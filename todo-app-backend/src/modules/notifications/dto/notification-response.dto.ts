import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Notification, NotificationType, Prisma } from '@prisma/client';

export class NotificationResponseDto implements Notification {
  @ApiProperty({ description: 'Notification ID', example: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'User ID', example: 'uuid' })
  userId!: string;

  @ApiPropertyOptional({ description: 'Related todo ID', example: 'uuid' })
  todoId!: string | null;

  @ApiProperty({ description: 'Notification type', enum: NotificationType })
  type!: NotificationType;

  @ApiProperty({ description: 'Notification title', example: 'Task completed' })
  title!: string;

  @ApiProperty({
    description: 'Notification message',
    example: 'Your task was marked complete',
  })
  message!: string;

  @ApiProperty({
    description: 'Whether the notification has been read',
    example: false,
  })
  read!: boolean;

  @ApiPropertyOptional({ description: 'Additional metadata' })
  data!: Prisma.JsonValue | null;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
