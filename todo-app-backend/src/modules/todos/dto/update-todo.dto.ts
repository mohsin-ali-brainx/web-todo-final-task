import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { TodoPriorityDto } from './create-todo.dto';

export class UpdateTodoDto {
  @ApiPropertyOptional({ description: 'Todo title', example: 'Updated title' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({ description: 'Todo description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Priority level', enum: TodoPriorityDto })
  @IsOptional()
  @IsEnum(TodoPriorityDto)
  priority?: TodoPriorityDto;

  @ApiPropertyOptional({ description: 'Category ID', example: 'uuid' })
  @IsOptional()
  @IsUUID()
  categoryId?: string | null;

  @ApiPropertyOptional({ description: 'Due date ISO string' })
  @IsOptional()
  @IsDateString()
  dueDate?: string | null;

  @ApiPropertyOptional({ description: 'Completion status', example: false })
  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}
