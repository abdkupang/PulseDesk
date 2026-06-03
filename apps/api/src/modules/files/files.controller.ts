import {
  Controller, Get, Post, Delete, Param, Query,
  UseGuards, UseInterceptors, UploadedFile, Body,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FilesService } from './files.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import * as multer from 'multer';

@ApiTags('files')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get()
  findAll(
    @Query('organizationId') orgId: string,
    @Query('projectId') projectId?: string,
    @Query('taskId') taskId?: string,
  ) {
    return this.filesService.findAll(orgId, projectId, taskId);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file', {
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  }))
  @ApiConsumes('multipart/form-data')
  upload(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: any,
    @Body('organizationId') orgId: string,
    @Body('projectId') projectId?: string,
    @Body('taskId') taskId?: string,
  ) {
    return this.filesService.upload(file, user.id, orgId, projectId, taskId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.filesService.delete(id);
  }

  @Get(':key/presigned')
  getPresigned(@Param('key') key: string) {
    return this.filesService.getPresignedUrl(key);
  }
}
