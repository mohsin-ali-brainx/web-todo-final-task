import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CollaboratorRole, TodoCollaborator } from '@prisma/client';

export class CollaboratorUserDto {
  @ApiProperty({ description: 'User ID', example: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'User name', example: 'Jane Doe' })
  name!: string;

  @ApiProperty({ description: 'User email', example: 'jane@example.com' })
  email!: string;
}

export class CollaboratorResponseDto implements TodoCollaborator {
  @ApiProperty({ description: 'Collaborator record ID', example: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Todo ID', example: 'uuid' })
  todoId!: string;

  @ApiProperty({ description: 'User ID', example: 'uuid' })
  userId!: string;

  @ApiProperty({ description: 'Collaborator role', enum: CollaboratorRole })
  role!: CollaboratorRole;

  @ApiProperty({ description: 'Invitation timestamp' })
  invitedAt!: Date;

  @ApiPropertyOptional({ description: 'Acceptance timestamp' })
  acceptedAt!: Date | null;

  @ApiProperty({ description: 'Collaborator user details' })
  user!: CollaboratorUserDto;
}

export class PendingCollaborationDto {
  @ApiProperty({ description: 'Collaborator record ID', example: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Todo ID', example: 'uuid' })
  todoId!: string;

  @ApiProperty({ description: 'Todo title', example: 'Finish report' })
  todoTitle!: string;

  @ApiProperty({ description: 'Owner name', example: 'John Doe' })
  ownerName!: string;

  @ApiProperty({ description: 'Collaborator role', enum: CollaboratorRole })
  role!: CollaboratorRole;

  @ApiProperty({ description: 'Invitation timestamp' })
  invitedAt!: Date;
}
