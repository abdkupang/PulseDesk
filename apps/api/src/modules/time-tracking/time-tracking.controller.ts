import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { TimeTrackingService } from './time-tracking.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('time-tracking')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('time-tracking')
export class TimeTrackingController {
  constructor(private readonly service: TimeTrackingService) {}

  @Get('logs')
  getLogs(@CurrentUser() user: any, @Query() query: any) {
    return this.service.getLogs(user.id, query);
  }

  @Get('running')
  getRunning(@CurrentUser() user: any) {
    return this.service.getRunningTimer(user.id);
  }

  @Get('weekly-stats')
  getWeekly(@CurrentUser() user: any) {
    return this.service.getWeeklyStats(user.id);
  }

  @Post('start')
  start(@CurrentUser() user: any, @Body() body: { projectId: string; taskId?: string; description?: string }) {
    return this.service.startTimer(user.id, body.projectId, body.taskId, body.description);
  }

  @Patch(':id/stop')
  stop(@Param('id') id: string) {
    return this.service.stopTimer(id);
  }

  @Post('manual')
  createManual(@CurrentUser() user: any, @Body() body: any) {
    return this.service.createManual(user.id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.deleteLog(id);
  }
}
