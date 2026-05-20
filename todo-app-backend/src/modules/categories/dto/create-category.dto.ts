import { ApiProperty } from '@nestjs/swagger';
import { IsHexColor, IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ description: 'Category name', example: 'Work' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name!: string;

  @ApiProperty({ description: 'Hex color code', example: '#3B82F6' })
  @IsString()
  @IsHexColor()
  color!: string;
}

export class UpdateCategoryDto extends CreateCategoryDto {}
