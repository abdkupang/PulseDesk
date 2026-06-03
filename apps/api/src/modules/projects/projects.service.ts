import {
  Injectable, NotFoundException, ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import slugify from 'slugify';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string, userId: string) {
    return this.prisma.project.findMany({
      where: {
        organizationId,
        isArchived: false,
        members: { some: { userId } },
      },
      include: {
        client: { select: { id: true, name: true, company: true } },
        members: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
        _count: { select: { tasks: true, sprints: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        client: true,
        members: {
          include: {
            user: { select: { id: true, name: true, avatar: true, email: true } },
          },
        },
        sprints: { orderBy: { createdAt: 'desc' } },
        _count: { select: { tasks: true } },
      },
    });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async create(organizationId: string, userId: string, data: any) {
    const slug = slugify(data.name, { lower: true, strict: true }) + '-' + Date.now();
    return this.prisma.project.create({
      data: {
        ...data,
        slug,
        organizationId,
        members: {
          create: { userId, role: 'OWNER' },
        },
      },
      include: {
        members: { include: { user: { select: { id: true, name: true, avatar: true } } } },
      },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.project.update({
      where: { id },
      data,
    });
  }

  async archive(id: string) {
    return this.prisma.project.update({
      where: { id },
      data: { isArchived: true },
    });
  }

  async addMember(projectId: string, userId: string, role: any = 'MEMBER') {
    return this.prisma.projectMember.create({
      data: { projectId, userId, role },
      include: { user: { select: { id: true, name: true, avatar: true, email: true } } },
    });
  }

  async removeMember(projectId: string, userId: string) {
    await this.prisma.projectMember.delete({
      where: { userId_projectId: { userId, projectId } },
    });
    return { message: 'Member removed' };
  }

  async getStats(projectId: string) {
    const [taskCounts, timeLogs] = await Promise.all([
      this.prisma.task.groupBy({
        by: ['status'],
        where: { projectId },
        _count: { id: true },
      }),
      this.prisma.timeLog.aggregate({
        where: { projectId },
        _sum: { duration: true },
      }),
    ]);

    return {
      tasksByStatus: taskCounts,
      totalTimeSeconds: timeLogs._sum.duration || 0,
    };
  }
}
