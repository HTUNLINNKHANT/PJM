import { Controller, Get, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ActivityLogsService } from './activity-logs.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Activity Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('activity-logs')
export class ActivityLogsController {
  constructor(private activityLogsService: ActivityLogsService) {}

  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.activityLogsService.findAll(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Get('recent')
  findRecent(@Query('limit') limit?: string) {
    return this.activityLogsService.findRecent(limit ? parseInt(limit) : 10);
  }

  @Get('my')
  findMyLogs(@Req() req: any, @Query('limit') limit?: string) {
    return this.activityLogsService.findByUser(req.user.id, limit ? parseInt(limit) : 10);
  }
}
