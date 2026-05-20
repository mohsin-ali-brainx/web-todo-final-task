import { ApiProperty } from '@nestjs/swagger';
import { Category } from '@prisma/client';

export class CategoryResponseDto implements Category {
  @ApiProperty({ description: 'Category ID', example: 'uuid' })
  id!: string;

  @ApiProperty({ description: 'Category name', example: 'Work' })
  name!: string;

  @ApiProperty({ description: 'Hex color', example: '#3B82F6' })
  color!: string;

  @ApiProperty({ description: 'Owner user ID', example: 'uuid' })
  userId!: string;

  @ApiProperty({ description: 'Creation timestamp' })
  createdAt!: Date;
}
