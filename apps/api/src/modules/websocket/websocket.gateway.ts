import {
  WebSocketGateway, WebSocketServer,
  SubscribeMessage, OnGatewayConnection,
  OnGatewayDisconnect, ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface ConnectedUser {
  userId: string;
  socketId: string;
  workspaceId?: string;
  projectIds: string[];
}

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  },
  namespace: '/',
})
export class WebsocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(WebsocketGateway.name);
  private connectedUsers = new Map<string, ConnectedUser>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token ||
        client.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.config.get('jwt.secret'),
      });

      this.connectedUsers.set(client.id, {
        userId: payload.sub,
        socketId: client.id,
        projectIds: [],
      });

      client.join(`user:${payload.sub}`);
      this.logger.log(`Client connected: ${payload.sub}`);

      // Broadcast online presence
      this.server.emit('presence:online', { userId: payload.sub });
    } catch (err) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const user = this.connectedUsers.get(client.id);
    if (user) {
      this.server.emit('presence:offline', { userId: user.userId });
      this.connectedUsers.delete(client.id);
      this.logger.log(`Client disconnected: ${user.userId}`);
    }
  }

  @SubscribeMessage('join:project')
  handleJoinProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { projectId: string },
  ) {
    client.join(`project:${data.projectId}`);
    const user = this.connectedUsers.get(client.id);
    if (user) {
      user.projectIds.push(data.projectId);
      // Notify others in the project
      client.to(`project:${data.projectId}`).emit('presence:joined', {
        userId: user.userId,
        projectId: data.projectId,
      });
    }
  }

  @SubscribeMessage('leave:project')
  handleLeaveProject(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { projectId: string },
  ) {
    client.leave(`project:${data.projectId}`);
  }

  @SubscribeMessage('typing:start')
  handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { taskId: string; projectId: string },
  ) {
    const user = this.connectedUsers.get(client.id);
    client.to(`project:${data.projectId}`).emit('typing:started', {
      userId: user?.userId,
      taskId: data.taskId,
    });
  }

  @SubscribeMessage('typing:stop')
  handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { taskId: string; projectId: string },
  ) {
    const user = this.connectedUsers.get(client.id);
    client.to(`project:${data.projectId}`).emit('typing:stopped', {
      userId: user?.userId,
      taskId: data.taskId,
    });
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket) {
    client.emit('pong', { timestamp: Date.now() });
  }

  // Helper methods for emitting from services
  emitToProject(projectId: string, event: string, data: any) {
    this.server.to(`project:${projectId}`).emit(event, data);
  }

  emitToUser(userId: string, event: string, data: any) {
    this.server.to(`user:${userId}`).emit(event, data);
  }

  emitToAll(event: string, data: any) {
    this.server.emit(event, data);
  }

  getOnlineUsers(): string[] {
    return Array.from(this.connectedUsers.values()).map(u => u.userId);
  }
}
