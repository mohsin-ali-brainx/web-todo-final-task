import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export enum TodoPriorityDto {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

export class CreateTodoDto {
  @ApiProperty({ description: 'Todo title', example: 'Finish project report' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @ApiPropertyOptional({
    description: 'Todo description',
    example: 'Include Q1 metrics',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Priority level',
    enum: TodoPriorityDto,
    example: TodoPriorityDto.MEDIUM,
  })
  @IsEnum(TodoPriorityDto)
  priority!: TodoPriorityDto;

  @ApiPropertyOptional({ description: 'Category ID', example: 'uuid' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    description: 'Due date ISO string',
    example: '2026-06-01T12:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
