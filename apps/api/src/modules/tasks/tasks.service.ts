import {
  Injectable, NotFoundException, ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { WebsocketGateway } from '../websocket/websocket.gateway';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { MoveTaskDto } from './dto/move-task.dto';
import { TaskStatus, TaskPriority } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly wsGateway: WebsocketGateway,
  ) {}

  async findAll(projectId: string, query: any) {
    const where: any = { projectId };

    if (query.status) where.status = query.status;
    if (query.assigneeId) where.assigneeId = query.assigneeId;
    if (query.sprintId) where.sprintId = query.sprintId;
    if (query.priority) where.priority = query.priority;
    if (query.search) {
      where.OR = [
        { title: { contains: query.search, mode: 'insensitive' } },
        { description: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const tasks = await this.prisma.task.findMany({
      where,
      include: {
        assignee: { select: { id: true, name: true, avatar: true, email: true } },
        creator: { select: { id: true, name: true, avatar: true } },
        subTasks: { select: { id: true, title: true, status: true } },
        _count: { select: { comments: true, subTasks: true } },
      },
      orderBy: [{ position: 'asc' }, { createdAt: 'desc' }],
    });

    return tasks;
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        assignee: { select: { id: true, name: true, avatar: true, email: true } },
        creator: { select: { id: true, name: true, avatar: true } },
        sprint: { select: { id: true, name: true } },
        subTasks: {
          include: {
            assignee: { select: { id: true, name: true, avatar: true } },
          },
        },
        comments: {
          include: {
            user: { select: { id: true, name: true, avatar: true } },
            replies: {
              include: {
                user: { select: { id: true, name: true, avatar: true } },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        timeLogs: {
          include: {
            user: { select: { id: true, name: true } },
          },
        },
        files: true,
        _count: { select: { comments: true } },
      },
    });

    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async create(projectId: string, userId: string, dto: CreateTaskDto) {
    // Get max position in the column
    const maxPos = await this.prisma.task.aggregate({
      where: { projectId, status: dto.status || TaskStatus.BACKLOG },
      _max: { position: true },
    });

    const task = await this.prisma.task.create({
      data: {
        ...dto,
        projectId,
        creatorId: userId,
        position: (maxPos._max.position || 0) + 1000,
        status: dto.status || TaskStatus.BACKLOG,
      },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        creator: { select: { id: true, name: true, avatar: true } },
      },
    });

    // Log activity
    await this.prisma.activity.create({
      data: {
        type: 'TASK_CREATED',
        userId,
        projectId,
        taskId: task.id,
        metadata: { taskTitle: task.title },
      },
    });

    // Emit WebSocket event
    this.wsGateway.emitToProject(projectId, 'task:created', task);

    // Notify assignee
    if (task.assigneeId && task.assigneeId !== userId) {
      await this.prisma.notification.create({
        data: {
          userId: task.assigneeId,
          type: 'TASK_ASSIGNED',
          title: 'New task assigned',
          body: `You were assigned "${task.title}"`,
          data: { taskId: task.id, projectId },
        },
      });
      this.wsGateway.emitToUser(task.assigneeId, 'notification:new', {
        type: 'TASK_ASSIGNED',
        taskId: task.id,
      });
    }

    return task;
  }

  async update(id: string, userId: string, dto: UpdateTaskDto) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        ...dto,
        completedAt: dto.status === TaskStatus.DONE ? new Date() : task.completedAt,
      },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        creator: { select: { id: true, name: true, avatar: true } },
      },
    });

    // Log status change activity
    if (dto.status && dto.status !== task.status) {
      await this.prisma.activity.create({
        data: {
          type: 'TASK_STATUS_CHANGED',
          userId,
          projectId: task.projectId,
          taskId: id,
          metadata: { from: task.status, to: dto.status, taskTitle: task.title },
        },
      });
    }

    // Emit WebSocket event
    this.wsGateway.emitToProject(task.projectId, 'task:updated', updated);

    return updated;
  }

  async move(id: string, userId: string, dto: MoveTaskDto) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        status: dto.status,
        position: dto.position,
        completedAt: dto.status === TaskStatus.DONE ? new Date() : null,
      },
    });

    await this.prisma.activity.create({
      data: {
        type: 'TASK_STATUS_CHANGED',
        userId,
        projectId: task.projectId,
        taskId: id,
        metadata: { from: task.status, to: dto.status, taskTitle: task.title },
      },
    });

    this.wsGateway.emitToProject(task.projectId, 'task:moved', {
      taskId: id,
      status: dto.status,
      position: dto.position,
    });

    return updated;
  }

  async delete(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');

    await this.prisma.task.delete({ where: { id } });
    this.wsGateway.emitToProject(task.projectId, 'task:deleted', { taskId: id });

    return { message: 'Task deleted' };
  }

  async addComment(taskId: string, userId: string, content: string, parentId?: string) {
    const comment = await this.prisma.comment.create({
      data: { content, userId, taskId, parentId },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    this.wsGateway.emitToProject(task!.projectId, 'task:commented', comment);

    return comment;
  }

  async getKanbanBoard(projectId: string) {
    const statuses = ['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE', 'CANCELLED'];
    const tasks = await this.prisma.task.findMany({
      where: { projectId, parentTaskId: null },
      include: {
        assignee: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true, subTasks: true } },
      },
      orderBy: { position: 'asc' },
    });

    const board: Record<string, any[]> = {};
    statuses.forEach(s => { board[s] = []; });
    tasks.forEach(t => { board[t.status]?.push(t); });

    return board;
  }
}
