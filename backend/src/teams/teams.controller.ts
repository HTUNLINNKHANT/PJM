import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Teams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('teams')
export class TeamsController {
  constructor(private teamsService: TeamsService) {}

  @Post()
  @Roles(Role.ADMIN, Role.DEPARTMENT_MANAGER)
  create(@Body() createTeamDto: CreateTeamDto, @Req() req: any) {
    return this.teamsService.create(createTeamDto, req.user);
  }

  @Get()
  findAll(@Query() paginationDto: PaginationDto, @Req() req: any) {
    return this.teamsService.findAll(paginationDto, req.user);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.teamsService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.DEPARTMENT_MANAGER, Role.TEAM_LEADER)
  update(@Param('id') id: string, @Body() updateTeamDto: UpdateTeamDto) {
    return this.teamsService.update(id, updateTeamDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.DEPARTMENT_MANAGER)
  remove(@Param('id') id: string) {
    return this.teamsService.remove(id);
  }

  @Post(':id/members/:userId')
  @Roles(Role.ADMIN, Role.DEPARTMENT_MANAGER, Role.TEAM_LEADER)
  addMember(@Param('id') id: string, @Param('userId') userId: string) {
    return this.teamsService.addMember(id, userId);
  }

  @Delete(':id/members/:userId')
  @Roles(Role.ADMIN, Role.DEPARTMENT_MANAGER, Role.TEAM_LEADER)
  removeMember(@Param('id') id: string, @Param('userId') userId: string) {
    return this.teamsService.removeMember(id, userId);
  }
}
