import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Notification } from '@prisma/client';
import { Server, Socket } from 'socket.io';
import {
  SOCKET_EVENTS,
  SOCKET_NAMESPACE,
  SOCKET_ROOMS,
} from '../../common/constants';
import { JwtPayload } from '../../common/types/jwt-payload.type';
import { TodoResponseDto } from '../todos/dto/todo-response.dto';

interface AuthenticatedSocket extends Socket {
  data: {
    userId: string;
  };
}

interface PongPayload {
  timestamp: string;
}

@WebSocketGateway({ namespace: SOCKET_NAMESPACE })
export class NotificationsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(NotificationsGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: AuthenticatedSocket): Promise<void> {
    try {
      const rawToken = client.handshake.auth?.token;
      const token = typeof rawToken === 'string' ? rawToken : undefined;

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      });

      client.data = { userId: payload.sub };
      await client.join(SOCKET_ROOMS.USER(payload.sub));
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(): void {
    this.logger.debug('Client disconnected');
  }

  @SubscribeMessage(SOCKET_EVENTS.PING)
  handlePing(@ConnectedSocket() client: AuthenticatedSocket): PongPayload {
    const payload: PongPayload = { timestamp: new Date().toISOString() };
    client.emit(SOCKET_EVENTS.PONG, payload);
    return payload;
  }

  emitToUser<T>(userId: string, event: string, payload: T): void {
    this.server.to(SOCKET_ROOMS.USER(userId)).emit(event, payload);
  }

  emitTodoCreated(userId: string, todo: TodoResponseDto): void {
    this.emitToUser(userId, SOCKET_EVENTS.TODO_CREATED, todo);
  }

  emitTodoUpdated(userId: string, todo: TodoResponseDto): void {
    this.emitToUser(userId, SOCKET_EVENTS.TODO_UPDATED, todo);
  }

  emitTodoDeleted(userId: string, payload: { id: string }): void {
    this.emitToUser(userId, SOCKET_EVENTS.TODO_DELETED, payload);
  }

  emitTodoToggle(
    userId: string,
    payload: { id: string; completed: boolean },
  ): void {
    this.emitToUser(userId, SOCKET_EVENTS.TODO_TOGGLE, payload);
  }

  emitNotificationNew(userId: string, notification: Notification): void {
    this.emitToUser(userId, SOCKET_EVENTS.NOTIFICATION_NEW, notification);
  }

  emitCollaborationInvite(
    userId: string,
    payload: { todoId: string; todoTitle: string; inviterName: string },
  ): void {
    this.emitToUser(userId, SOCKET_EVENTS.COLLABORATION_INVITE, payload);
  }

  emitCollaborationAccepted(
    userId: string,
    payload: { todoId: string; collaboratorName: string },
  ): void {
    this.emitToUser(userId, SOCKET_EVENTS.COLLABORATION_ACCEPTED, payload);
  }

  emitCollaborationRemoved(userId: string, payload: { todoId: string }): void {
    this.emitToUser(userId, SOCKET_EVENTS.COLLABORATION_REMOVED, payload);
  }

  emitToTodoParticipants(
    userIds: string[],
    event: string,
    payload: unknown,
  ): void {
    const uniqueIds = [...new Set(userIds)];
    for (const userId of uniqueIds) {
      this.emitToUser(userId, event, payload);
    }
  }
}
