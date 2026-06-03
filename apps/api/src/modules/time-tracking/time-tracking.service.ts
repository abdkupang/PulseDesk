import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class TimeTrackingService {
  constructor(private readonly prisma: PrismaService) {}

  async startTimer(userId: string, projectId: string, taskId?: string, description?: string) {
    // Stop any running timer first
    const running = await this.prisma.timeLog.findFirst({
      where: { userId, endedAt: null },
    });
    if (running) {
      await this.stopTimer(running.id);
    }

    return this.prisma.timeLog.create({
      data: {
        userId,
        projectId,
        taskId,
        description,
        startedAt: new Date(),
        isBillable: true,
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        task: { select: { id: true, title: true } },
      },
    });
  }

  async stopTimer(id: string) {
    const log = await this.prisma.timeLog.findUnique({ where: { id } });
    if (!log) throw new NotFoundException('Timer not found');
    if (log.endedAt) throw new BadRequestException('Timer already stopped');

    const endedAt = new Date();
    const duration = Math.floor((endedAt.getTime() - log.startedAt.getTime()) / 1000);

    return this.prisma.timeLog.update({
      where: { id },
      data: { endedAt, duration },
    });
  }

  async getRunningTimer(userId: string) {
    return this.prisma.timeLog.findFirst({
      where: { userId, endedAt: null },
      include: {
        project: { select: { id: true, name: true, color: true } },
        task: { select: { id: true, title: true } },
      },
    });
  }

  async getLogs(userId: string, query: any) {
    const where: any = { userId };
    if (query.projectId) where.projectId = query.projectId;
    if (query.startDate) where.startedAt = { gte: new Date(query.startDate) };

    return this.prisma.timeLog.findMany({
      where,
      include: {
        project: { select: { id: true, name: true, color: true } },
        task: { select: { id: true, title: true } },
      },
      orderBy: { startedAt: 'desc' },
      take: query.limit ? parseInt(query.limit) : 100,
    });
  }

  async createManual(userId: string, data: {
    projectId: string;
    taskId?: string;
    description?: string;
    startedAt: Date;
    endedAt: Date;
    isBillable?: boolean;
  }) {
    const duration = Math.floor(
      (new Date(data.endedAt).getTime() - new Date(data.startedAt).getTime()) / 1000,
    );
    return this.prisma.timeLog.create({
      data: { ...data, userId, duration },
    });
  }

  async deleteLog(id: string) {
    await this.prisma.timeLog.delete({ where: { id } });
    return { message: 'Time log deleted' };
  }

  async getWeeklyStats(userId: string) {
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const logs = await this.prisma.timeLog.findMany({
      where: { userId, startedAt: { gte: startOfWeek }, endedAt: { not: null } },
      include: {
        project: { select: { id: true, name: true, color: true } },
      },
    });

    const totalSeconds = logs.reduce((sum, l) => sum + (l.duration || 0), 0);
    const byProject: Record<string, any> = {};

    logs.forEach(log => {
      const pid = log.projectId;
      if (!byProject[pid]) {
        byProject[pid] = {
          project: log.project,
          totalSeconds: 0,
          entries: 0,
        };
      }
      byProject[pid].totalSeconds += log.duration || 0;
      byProject[pid].entries += 1;
    });

    return {
      totalSeconds,
      totalHours: Math.round(totalSeconds / 3600 * 10) / 10,
      byProject: Object.values(byProject),
      logs,
    };
  }
}
