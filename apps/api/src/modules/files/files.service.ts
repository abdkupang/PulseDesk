import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import * as Minio from 'minio';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';

@Injectable()
export class FilesService {
  private readonly logger = new Logger(FilesService.name);
  private readonly minioClient: Minio.Client;
  private readonly bucket: string;

  constructor(private readonly prisma: PrismaService) {
    this.bucket = process.env.MINIO_BUCKET || 'pulsedesk-files';
    this.minioClient = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || 'localhost',
      port: parseInt(process.env.MINIO_PORT || '9000'),
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
      secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
    });
    this.initBucket();
  }

  private async initBucket() {
    try {
      const exists = await this.minioClient.bucketExists(this.bucket);
      if (!exists) {
        await this.minioClient.makeBucket(this.bucket, 'us-east-1');
        this.logger.log(`Bucket "${this.bucket}" created`);
      }
    } catch (err) {
      this.logger.warn(`MinIO not available: ${err.message}`);
    }
  }

  async upload(
    file: Express.Multer.File,
    userId: string,
    organizationId: string,
    projectId?: string,
    taskId?: string,
  ) {
    const ext = path.extname(file.originalname);
    const key = `${organizationId}/${uuidv4()}${ext}`;

    let url = `http://${process.env.MINIO_ENDPOINT || 'localhost'}:${process.env.MINIO_PORT || '9000'}/${this.bucket}/${key}`;

    try {
      await this.minioClient.putObject(
        this.bucket,
        key,
        file.buffer,
        file.size,
        { 'Content-Type': file.mimetype },
      );
    } catch (err) {
      this.logger.error(`MinIO upload failed: ${err.message}. Falling back to Base64 URI.`);
      // Fall back to base64 URL for dev
      url = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
    }

    const fileType = this.getFileType(file.mimetype);

    const record = await this.prisma.file.create({
      data: {
        name: key,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size,
        url,
        key,
        type: fileType,
        uploaderId: userId,
        organizationId,
        projectId,
        taskId,
      },
    });

    return record;
  }

  async findAll(organizationId: string, projectId?: string, taskId?: string) {
    const where: any = { organizationId };
    if (projectId) where.projectId = projectId;
    if (taskId) where.taskId = taskId;

    return this.prisma.file.findMany({
      where,
      include: {
        uploader: { select: { id: true, name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async delete(id: string) {
    const file = await this.prisma.file.findUnique({ where: { id } });
    if (!file) return { message: 'File not found' };

    try {
      await this.minioClient.removeObject(this.bucket, file.key);
    } catch (err) {
      this.logger.warn(`MinIO delete failed: ${err.message}`);
    }

    await this.prisma.file.delete({ where: { id } });
    return { message: 'File deleted' };
  }

  async getPresignedUrl(key: string) {
    try {
      return await this.minioClient.presignedGetObject(this.bucket, key, 3600);
    } catch {
      return `http://${process.env.MINIO_ENDPOINT || 'localhost'}:${process.env.MINIO_PORT || '9000'}/${this.bucket}/${key}`;
    }
  }

  private getFileType(mimeType: string): any {
    if (mimeType.startsWith('image/')) return 'IMAGE';
    if (mimeType.startsWith('video/')) return 'VIDEO';
    if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return 'DOCUMENT';
    if (mimeType.includes('zip') || mimeType.includes('tar') || mimeType.includes('gzip')) return 'ARCHIVE';
    return 'OTHER';
  }
}
