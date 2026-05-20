import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class VerifyEmailDto {
  @ApiProperty()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString({ message: 'token must be a string' })
  @IsNotEmpty({ message: 'token is required' })
  @IsUUID('4', { message: 'token must be a valid UUID' })
  token!: string;
}
