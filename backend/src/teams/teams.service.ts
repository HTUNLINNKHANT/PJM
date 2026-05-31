import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { PaginationDto } from '../common/dto/pagination.dto';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) {}

  async create(createTeamDto: CreateTeamDto, currentUser?: { id: string; role: string }) {
    // If manager, ensure they can only create teams in their own department
    if (currentUser && currentUser.role === 'DEPARTMENT_MANAGER') {
      const user = await this.prisma.user.findUnique({
        where: { id: currentUser.id },
        select: { departmentId: true },
      });
      if (user?.departmentId && user.departmentId !== createTeamDto.departmentId) {
        throw new ForbiddenException('You can only create teams in your own department');
      }
    }

    return this.prisma.team.create({
      data: createTeamDto,
      include: {
        department: { select: { id: true, name: true } },
        leader: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async findAll(paginationDto: PaginationDto, currentUser?: { id: string; role: string }) {
    const { page = 1, limit = 10, search } = paginationDto;
    const skip = (page - 1) * limit;

    const where: any = {};

    // Scope by role
    if (currentUser) {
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
          where.id = user.teamId;
        }
      }
    }

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    const [teams, total] = await Promise.all([
      this.prisma.team.findMany({
        where,
        skip,
        take: limit,
        include: {
          department: { select: { id: true, name: true } },
          leader: { select: { id: true, firstName: true, lastName: true, email: true } },
          _count: { select: { members: true, projects: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.team.count({ where }),
    ]);

    return {
      data: teams,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        department: { select: { id: true, name: true } },
        leader: { select: { id: true, firstName: true, lastName: true, email: true } },
        members: { select: { id: true, firstName: true, lastName: true, role: true, email: true } },
        projects: { select: { id: true, name: true, status: true } },
      },
    });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  async update(id: string, updateTeamDto: UpdateTeamDto) {
    await this.findOne(id);
    return this.prisma.team.update({
      where: { id },
      data: updateTeamDto,
      include: {
        department: { select: { id: true, name: true } },
        leader: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.team.delete({ where: { id } });
  }

  async addMember(teamId: string, userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { teamId },
    });
  }

  async removeMember(teamId: string, userId: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { teamId: null },
    });
  }
}
