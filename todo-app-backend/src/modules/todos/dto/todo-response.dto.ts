import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CollaboratorRole, Priority, Todo } from '@prisma/client';

export class TodoCollaboratorUserDto {
  @ApiProperty({ description: 'User ID', example: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'User name', example: 'Jane Doe' })
  name!: string;

  @ApiProperty({ description: 'User email', example: 'jane@example.com' })
  email!: string;
}

export class TodoCollaboratorDto {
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
  user!: TodoCollaboratorUserDto;
}

export class TodoCategoryDto {
  @ApiProperty({ description: 'Category ID', example: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Category name', example: 'Work' })
  name!: string;

  @ApiProperty({ description: 'Category color', example: '#3B82F6' })
  color!: string;
}

export class TodoResponseDto implements Todo {
  @ApiProperty({ description: 'Todo ID', example: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Todo title', example: 'Finish report' })
  title!: string;

  @ApiPropertyOptional({ description: 'Todo description' })
  description!: string | null;

  @ApiProperty({ description: 'Completion status', example: false })
  completed!: boolean;

  @ApiProperty({ description: 'Priority', enum: Priority })
  priority!: Priority;

  @ApiPropertyOptional({ description: 'Due date' })
  dueDate!: Date | null;

  @ApiProperty({ description: 'Owner user ID', example: 'uuid' })
  userId!: string;

  @ApiPropertyOptional({ description: 'Category ID' })
  categoryId!: string | null;

  @ApiProperty({ description: 'Created at' })
  createdAt!: Date;

  @ApiProperty({ description: 'Updated at' })
  updatedAt!: Date;

  @ApiPropertyOptional({ description: 'Linked category' })
  category?: TodoCategoryDto | null;

  @ApiPropertyOptional({ description: 'Number of collaborators', example: 2 })
  collaboratorsCount?: number;

  @ApiPropertyOptional({ description: 'Full collaborators list' })
  collaborators?: TodoCollaboratorDto[];
}
