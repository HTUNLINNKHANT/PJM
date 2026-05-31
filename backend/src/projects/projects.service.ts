import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(createProjectDto: CreateProjectDto, creatorId: string) {
    return this.prisma.project.create({
      data: { ...createProjectDto, creatorId },
      include: {
        team: { select: { id: true, name: true } },
        creator: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { tasks: true } },
      },
    });
  }

  async findAll(
    paginationDto: PaginationDto & { status?: string; teamId?: string },
    currentUser?: { id: string; role: string },
  ) {
    const { page = 1, limit = 10, search, status, teamId } = paginationDto;
    const skip = (page - 1) * limit;

    const where: any = {};

    // Scope by role
    if (currentUser) {
      if (currentUser.role === 'DEPARTMENT_MANAGER') {
        // Manager sees projects from teams in their department
        const user = await this.prisma.user.findUnique({
          where: { id: currentUser.id },
          select: { departmentId: true },
        });
        if (user?.departmentId) {
          where.team = { departmentId: user.departmentId };
        }
      } else if (currentUser.role === 'TEAM_LEADER') {
        // Team leader sees only their team's projects
        const user = await this.prisma.user.findUnique({
          where: { id: currentUser.id },
          select: { teamId: true },
        });
        if (user?.teamId) {
          where.teamId = user.teamId;
        }
      } else if (currentUser.role === 'SENIOR_DEVELOPER' || currentUser.role === 'JUNIOR_DEVELOPER') {
        // Developers see projects from their team
        const user = await this.prisma.user.findUnique({
          where: { id: currentUser.id },
          select: { teamId: true },
        });
        if (user?.teamId) {
          where.teamId = user.teamId;
        }
      }
      // ADMIN sees all
    }

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }
    if (status) {
      where.status = status;
    }
    if (teamId) {
      where.teamId = teamId;
    }

    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: limit,
        include: {
          team: { select: { id: true, name: true } },
          creator: { select: { id: true, firstName: true, lastName: true } },
          _count: { select: { tasks: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      data: projects,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        team: {
          include: {
            members: { select: { id: true, firstName: true, lastName: true, role: true } },
          },
        },
        creator: { select: { id: true, firstName: true, lastName: true } },
        tasks: {
          include: {
            assignee: { select: { id: true, firstName: true, lastName: true } },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async update(id: string, updateProjectDto: UpdateProjectDto) {
    await this.findOne(id);
    return this.prisma.project.update({
      where: { id },
      data: updateProjectDto,
      include: {
        team: { select: { id: true, name: true } },
        creator: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.project.delete({ where: { id } });
  }
}
