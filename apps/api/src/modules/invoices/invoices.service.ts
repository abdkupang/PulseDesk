import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class InvoicesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(organizationId: string, query: any) {
    const where: any = { organizationId };
    if (query.status) where.status = query.status;
    if (query.clientId) where.clientId = query.clientId;

    return this.prisma.invoice.findMany({
      where,
      include: {
        client: { select: { id: true, name: true, company: true, email: true } },
        sender: { select: { id: true, name: true, avatar: true } },
        lineItems: true,
        _count: { select: { lineItems: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: {
        client: true,
        sender: { select: { id: true, name: true, email: true, avatar: true } },
        organization: true,
        lineItems: { orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!invoice) throw new NotFoundException('Invoice not found');
    return invoice;
  }

  async create(organizationId: string, senderId: string, data: any) {
    // Generate invoice number
    const count = await this.prisma.invoice.count({ where: { organizationId } });
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(3, '0')}`;

    const { lineItems, ...invoiceData } = data;

    // Calculate totals
    const subtotal = lineItems.reduce((sum: number, item: any) => sum + item.total, 0);
    const taxAmount = subtotal * ((invoiceData.taxRate || 0) / 100);
    const total = subtotal + taxAmount - (invoiceData.discount || 0);

    return this.prisma.invoice.create({
      data: {
        ...invoiceData,
        number: invoiceNumber,
        organizationId,
        senderId,
        subtotal,
        taxAmount,
        total,
        lineItems: {
          create: lineItems.map((item: any, idx: number) => ({
            ...item,
            sortOrder: idx,
          })),
        },
      },
      include: {
        client: true,
        lineItems: { orderBy: { sortOrder: 'asc' } },
        sender: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async update(id: string, data: any) {
    const { lineItems, ...invoiceData } = data;

    if (lineItems) {
      await this.prisma.invoiceItem.deleteMany({ where: { invoiceId: id } });
      const subtotal = lineItems.reduce((sum: number, item: any) => sum + item.total, 0);
      const taxAmount = subtotal * ((invoiceData.taxRate || 0) / 100);
      const total = subtotal + taxAmount - (invoiceData.discount || 0);

      return this.prisma.invoice.update({
        where: { id },
        data: {
          ...invoiceData,
          subtotal,
          taxAmount,
          total,
          lineItems: {
            create: lineItems.map((item: any, idx: number) => ({
              ...item,
              sortOrder: idx,
            })),
          },
        },
        include: { lineItems: true, client: true },
      });
    }

    return this.prisma.invoice.update({ where: { id }, data: invoiceData });
  }

  async markAsSent(id: string) {
    return this.prisma.invoice.update({
      where: { id },
      data: { status: 'SENT', sentAt: new Date() },
    });
  }

  async markAsPaid(id: string) {
    return this.prisma.invoice.update({
      where: { id },
      data: { status: 'PAID', paidAt: new Date() },
    });
  }

  async getAnalytics(organizationId: string) {
    const [totals, byStatus, monthly] = await Promise.all([
      this.prisma.invoice.aggregate({
        where: { organizationId },
        _sum: { total: true, subtotal: true },
        _count: { id: true },
      }),
      this.prisma.invoice.groupBy({
        by: ['status'],
        where: { organizationId },
        _sum: { total: true },
        _count: { id: true },
      }),
      this.prisma.invoice.findMany({
        where: { organizationId, status: 'PAID' },
        select: { paidAt: true, total: true },
        orderBy: { paidAt: 'asc' },
      }),
    ]);

    return { totals, byStatus, monthly };
  }

  async generatePdfData(id: string) {
    const invoice = await this.findOne(id);
    // Return structured data for PDF generation on the client or via Puppeteer
    return {
      invoice,
      generatedAt: new Date().toISOString(),
    };
  }
}
