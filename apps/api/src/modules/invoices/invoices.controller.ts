import {
  Controller, Get, Post, Patch, Body,
  Param, UseGuards, Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InvoicesService } from './invoices.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('invoices')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/invoices')
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Get()
  @ApiOperation({ summary: 'List all invoices' })
  findAll(@Param('orgId') orgId: string, @Query() query: any) {
    return this.invoicesService.findAll(orgId, query);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get invoice analytics' })
  getAnalytics(@Param('orgId') orgId: string) {
    return this.invoicesService.getAnalytics(orgId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice details' })
  findOne(@Param('id') id: string) {
    return this.invoicesService.findOne(id);
  }

  @Get(':id/pdf-data')
  @ApiOperation({ summary: 'Get invoice data for PDF generation' })
  getPdfData(@Param('id') id: string) {
    return this.invoicesService.generatePdfData(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new invoice' })
  create(
    @Param('orgId') orgId: string,
    @CurrentUser() user: any,
    @Body() body: any,
  ) {
    return this.invoicesService.create(orgId, user.id, body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update invoice' })
  update(@Param('id') id: string, @Body() body: any) {
    return this.invoicesService.update(id, body);
  }

  @Patch(':id/send')
  @ApiOperation({ summary: 'Mark invoice as sent' })
  markSent(@Param('id') id: string) {
    return this.invoicesService.markAsSent(id);
  }

  @Patch(':id/pay')
  @ApiOperation({ summary: 'Mark invoice as paid' })
  markPaid(@Param('id') id: string) {
    return this.invoicesService.markAsPaid(id);
  }
}
