import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true, lastActiveAt: true } },
          },
        },
        _count: { select: { projects: true, clients: true, invoices: true } },
      },
    });
    if (!org) throw new NotFoundException('Organization not found');
    return org;
  }

  async update(id: string, data: any) {
    return this.prisma.organization.update({ where: { id }, data });
  }

  async inviteMember(orgId: string, email: string, role: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) throw new NotFoundException('User with this email not found');

    return this.prisma.organizationMember.create({
      data: { organizationId: orgId, userId: user.id, role: role as any },
      include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
    });
  }

  async removeMember(orgId: string, userId: string) {
    await this.prisma.organizationMember.delete({
      where: { userId_organizationId: { userId, organizationId: orgId } },
    });
    return { message: 'Member removed' };
  }

  async updateMemberRole(orgId: string, userId: string, role: string) {
    return this.prisma.organizationMember.update({
      where: { userId_organizationId: { userId, organizationId: orgId } },
      data: { role: role as any },
    });
  }
}
