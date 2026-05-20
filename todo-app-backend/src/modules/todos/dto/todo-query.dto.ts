import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { PAGINATION } from '../../../common/constants';

export enum TodoFilterDto {
  ALL = 'all',
  ACTIVE = 'active',
  DONE = 'done',
}

export enum TodoPriorityFilterDto {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  ALL = 'all',
}

export enum TodoSortByDto {
  DATE = 'date',
  PRIORITY = 'priority',
  TITLE = 'title',
}

export enum TodoSortOrderDto {
  ASC = 'asc',
  DESC = 'desc',
}

export class TodoQueryDto {
  @ApiPropertyOptional({
    description: 'Completion filter',
    enum: TodoFilterDto,
    default: TodoFilterDto.ALL,
  })
  @IsOptional()
  @IsEnum(TodoFilterDto)
  filter?: TodoFilterDto = TodoFilterDto.ALL;

  @ApiPropertyOptional({
    description: 'Priority filter',
    enum: TodoPriorityFilterDto,
    default: TodoPriorityFilterDto.ALL,
  })
  @IsOptional()
  @IsEnum(TodoPriorityFilterDto)
  priority?: TodoPriorityFilterDto = TodoPriorityFilterDto.ALL;

  @ApiPropertyOptional({
    description: 'Search in title and description',
    example: 'report',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Category ID or all', example: 'all' })
  @IsOptional()
  @IsString()
  category?: string = 'all';

  @ApiPropertyOptional({ description: 'Page number', example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = PAGINATION.DEFAULT_PAGE;

  @ApiPropertyOptional({
    description: 'Items per page',
    example: 10,
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(PAGINATION.MAX_LIMIT)
  limit?: number = PAGINATION.DEFAULT_LIMIT;

  @ApiPropertyOptional({
    description: 'Sort field',
    enum: TodoSortByDto,
    default: TodoSortByDto.DATE,
  })
  @IsOptional()
  @IsEnum(TodoSortByDto)
  sortBy?: TodoSortByDto = TodoSortByDto.DATE;

  @ApiPropertyOptional({
    description: 'Sort order',
    enum: TodoSortOrderDto,
    default: TodoSortOrderDto.DESC,
  })
  @IsOptional()
  @IsEnum(TodoSortOrderDto)
  sortOrder?: TodoSortOrderDto = TodoSortOrderDto.DESC;
}
