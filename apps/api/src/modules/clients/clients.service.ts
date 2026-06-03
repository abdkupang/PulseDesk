import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string) {
    return this.prisma.client.findMany({
      where: { organizationId },
      include: {
        _count: { select: { projects: true, invoices: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        projects: {
          include: { _count: { select: { tasks: true } } },
        },
        invoices: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!client) throw new NotFoundException('Client not found');
    return client;
  }

  async create(organizationId: string, data: any) {
    return this.prisma.client.create({ data: { ...data, organizationId } });
  }

  async update(id: string, data: any) {
    return this.prisma.client.update({ where: { id }, data });
  }

  async delete(id: string) {
    await this.prisma.client.update({ where: { id }, data: { isActive: false } });
    return { message: 'Client deactivated' };
  }
}
