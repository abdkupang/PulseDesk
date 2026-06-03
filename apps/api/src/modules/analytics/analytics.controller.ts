import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('analytics')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard/:orgId')
  getDashboard(@Param('orgId') orgId: string, @CurrentUser() user: any) {
    return this.analyticsService.getDashboardOverview(orgId, user.id);
  }

  @Get('projects/:projectId')
  getProject(@Param('projectId') id: string) {
    return this.analyticsService.getProjectAnalytics(id);
  }

  @Get('time-report')
  getTimeReport(
    @CurrentUser() user: any,
    @Query('start') start: string,
    @Query('end') end: string,
  ) {
    return this.analyticsService.getTimeReport(
      user.id,
      new Date(start || Date.now() - 30 * 24 * 60 * 60 * 1000),
      new Date(end || Date.now()),
    );
  }
}
