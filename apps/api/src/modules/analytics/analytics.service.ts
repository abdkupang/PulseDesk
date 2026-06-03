import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardOverview(organizationId: string, userId: string) {
    const [projects, tasks, timeLogs, invoices, recentActivity] = await Promise.all([
      this.prisma.project.count({ where: { organizationId, isArchived: false } }),
      this.prisma.task.findMany({
        where: {
          project: { organizationId },
          assigneeId: userId,
          status: { in: ['TODO', 'IN_PROGRESS', 'IN_REVIEW'] },
        },
        take: 5,
        orderBy: { updatedAt: 'desc' },
        include: {
          project: { select: { id: true, name: true, color: true } },
        },
      }),
      this.prisma.timeLog.aggregate({
        where: { userId, startedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
        _sum: { duration: true },
      }),
      this.prisma.invoice.aggregate({
        where: { organizationId, status: 'PAID' },
        _sum: { total: true },
      }),
      this.prisma.activity.findMany({
        where: { project: { organizationId } },
        take: 20,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
          project: { select: { id: true, name: true } },
          task: { select: { id: true, title: true } },
        },
      }),
    ]);

    return {
      stats: {
        activeProjects: projects,
        weeklyHours: Math.round((timeLogs._sum.duration || 0) / 3600),
        totalRevenue: invoices._sum.total || 0,
        activeTasks: tasks.length,
      },
      myTasks: tasks,
      recentActivity,
    };
  }

  async getProjectAnalytics(projectId: string) {
    const [tasksByStatus, tasksByPriority, velocityData, memberStats] = await Promise.all([
      this.prisma.task.groupBy({
        by: ['status'],
        where: { projectId },
        _count: { id: true },
      }),
      this.prisma.task.groupBy({
        by: ['priority'],
        where: { projectId },
        _count: { id: true },
      }),
      this.prisma.sprint.findMany({
        where: { projectId },
        select: {
          id: true, name: true, status: true,
          startDate: true, endDate: true, velocity: true,
          _count: { select: { tasks: true } },
        },
        orderBy: { startDate: 'asc' },
      }),
      this.prisma.timeLog.groupBy({
        by: ['userId'],
        where: { projectId },
        _sum: { duration: true },
      }),
    ]);

    return { tasksByStatus, tasksByPriority, velocityData, memberStats };
  }

  async getTimeReport(userId: string, startDate: Date, endDate: Date) {
    return this.prisma.timeLog.findMany({
      where: {
        userId,
        startedAt: { gte: startDate, lte: endDate },
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        task: { select: { id: true, title: true } },
      },
      orderBy: { startedAt: 'desc' },
    });
  }
}
