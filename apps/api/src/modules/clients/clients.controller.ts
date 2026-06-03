import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ClientsService } from './clients.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('clients')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('organizations/:orgId/clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Get() findAll(@Param('orgId') orgId: string) { return this.clientsService.findAll(orgId); }
  @Get(':id') findOne(@Param('id') id: string) { return this.clientsService.findOne(id); }
  @Post() create(@Param('orgId') orgId: string, @Body() body: any) { return this.clientsService.create(orgId, body); }
  @Patch(':id') update(@Param('id') id: string, @Body() body: any) { return this.clientsService.update(id, body); }
  @Delete(':id') remove(@Param('id') id: string) { return this.clientsService.delete(id); }
}
