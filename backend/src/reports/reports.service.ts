import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats(userId: string, role: string) {
    const [totalProjects, totalTasks, completedTasks, overdueTasks, activeTasks] =
      await Promise.all([
        this.prisma.project.count(),
        this.prisma.task.count(),
        this.prisma.task.count({ where: { status: 'DONE' } }),
        this.prisma.task.count({
          where: { dueDate: { lt: new Date() }, status: { not: 'DONE' } },
        }),
        this.prisma.task.count({ where: { status: 'IN_PROGRESS' } }),
      ]);

    return {
      totalProjects,
      totalTasks,
      completedTasks,
      overdueTasks,
      activeTasks,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    };
  }

  async getProjectProgress() {
    const projects = await this.prisma.project.findMany({
      include: {
        _count: { select: { tasks: true } },
        tasks: { select: { status: true } },
        team: { select: { name: true } },
      },
    });

    return projects.map((project) => {
      const totalTasks = project.tasks.length;
      const completedTasks = project.tasks.filter((t) => t.status === 'DONE').length;
      return {
        id: project.id,
        name: project.name,
        status: project.status,
        team: project.team.name,
        totalTasks,
        completedTasks,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      };
    });
  }

  async getTaskDistribution() {
    const [todo, inProgress, review, done] = await Promise.all([
      this.prisma.task.count({ where: { status: 'TODO' } }),
      this.prisma.task.count({ where: { status: 'IN_PROGRESS' } }),
      this.prisma.task.count({ where: { status: 'REVIEW' } }),
      this.prisma.task.count({ where: { status: 'DONE' } }),
    ]);

    return { todo, inProgress, review, done };
  }

  async getTeamPerformance() {
    const teams = await this.prisma.team.findMany({
      include: {
        members: {
          include: {
            assignedTasks: { select: { status: true } },
          },
        },
        _count: { select: { projects: true } },
      },
    });

    return teams.map((team) => {
      const allTasks = team.members.flatMap((m) => m.assignedTasks);
      const completedTasks = allTasks.filter((t) => t.status === 'DONE').length;
      return {
        id: team.id,
        name: team.name,
        memberCount: team.members.length,
        projectCount: team._count.projects,
        totalTasks: allTasks.length,
        completedTasks,
        completionRate:
          allTasks.length > 0 ? Math.round((completedTasks / allTasks.length) * 100) : 0,
      };
    });
  }

  async getMemberPerformance(currentUser: { id: string; role: string }) {
    const where: any = {};

    // Scope by role
    if (currentUser.role === 'DEPARTMENT_MANAGER') {
      const user = await this.prisma.user.findUnique({
        where: { id: currentUser.id },
        select: { departmentId: true },
      });
      if (user?.departmentId) {
        where.departmentId = user.departmentId;
      }
    } else if (currentUser.role === 'TEAM_LEADER') {
      const user = await this.prisma.user.findUnique({
        where: { id: currentUser.id },
        select: { teamId: true },
      });
      if (user?.teamId) {
        where.teamId = user.teamId;
      }
    }

    // Exclude admins from performance tracking
    where.role = { in: ['TEAM_LEADER', 'SENIOR_DEVELOPER', 'JUNIOR_DEVELOPER'] };

    const members = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        team: { select: { name: true } },
        assignedTasks: {
          select: {
            status: true,
            priority: true,
            dueDate: true,
            createdAt: true,
            updatedAt: true,
          },
        },
      },
    });

    return members.map((member) => {
      const tasks = member.assignedTasks;
      const total = tasks.length;
      const done = tasks.filter((t) => t.status === 'DONE').length;
      const inProgress = tasks.filter((t) => t.status === 'IN_PROGRESS').length;
      const review = tasks.filter((t) => t.status === 'REVIEW').length;
      const todo = tasks.filter((t) => t.status === 'TODO').length;
      const overdue = tasks.filter(
        (t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'DONE',
      ).length;
      const highPriority = tasks.filter(
        (t) => (t.priority === 'HIGH' || t.priority === 'URGENT') && t.status !== 'DONE',
      ).length;

      return {
        id: member.id,
        firstName: member.firstName,
        lastName: member.lastName,
        email: member.email,
        role: member.role,
        team: member.team?.name || null,
        stats: {
          total,
          done,
          inProgress,
          review,
          todo,
          overdue,
          highPriority,
          completionRate: total > 0 ? Math.round((done / total) * 100) : 0,
        },
      };
    });
  }
}
