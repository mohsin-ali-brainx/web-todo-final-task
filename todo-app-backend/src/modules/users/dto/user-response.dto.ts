import { ApiProperty } from '@nestjs/swagger';
import { Prisma, User } from '@prisma/client';

export type SafeUser = Omit<
  User,
  | 'passwordHash'
  | 'verifyToken'
  | 'verifyTokenExp'
  | 'resetToken'
  | 'resetTokenExp'
>;

export const SAFE_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  isVerified: true,
  createdAt: true,
  updatedAt: true,
} as const satisfies Prisma.UserSelect;

export class UserResponseDto implements SafeUser {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty()
  isVerified!: boolean;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}
