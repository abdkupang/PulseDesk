import { Controller, Get, Patch, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('organizations')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly orgsService: OrganizationsService) {}

  @Get(':id')
  findOne(@Param('id') id: string) { return this.orgsService.findById(id); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) { return this.orgsService.update(id, body); }

  @Post(':id/members/invite')
  invite(@Param('id') id: string, @Body() body: { email: string; role: string }) {
    return this.orgsService.inviteMember(id, body.email, body.role);
  }

  @Delete(':id/members/:userId')
  removeMember(@Param('id') id: string, @Param('userId') userId: string) {
    return this.orgsService.removeMember(id, userId);
  }

  @Patch(':id/members/:userId/role')
  updateRole(@Param('id') id: string, @Param('userId') userId: string, @Body() body: { role: string }) {
    return this.orgsService.updateMemberRole(id, userId, body.role);
  }
}
