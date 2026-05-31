import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('dashboard')
  getDashboardStats(@Req() req: any) {
    return this.reportsService.getDashboardStats(req.user.id, req.user.role);
  }

  @Get('projects')
  @Roles(Role.ADMIN, Role.DEPARTMENT_MANAGER, Role.TEAM_LEADER)
  getProjectProgress() {
    return this.reportsService.getProjectProgress();
  }

  @Get('tasks/distribution')
  getTaskDistribution() {
    return this.reportsService.getTaskDistribution();
  }

  @Get('teams/performance')
  @Roles(Role.ADMIN, Role.DEPARTMENT_MANAGER, Role.TEAM_LEADER)
  getTeamPerformance() {
    return this.reportsService.getTeamPerformance();
  }

  @Get('members/performance')
  @Roles(Role.ADMIN, Role.DEPARTMENT_MANAGER, Role.TEAM_LEADER)
  getMemberPerformance(@Req() req: any) {
    return this.reportsService.getMemberPerformance(req.user);
  }
}
