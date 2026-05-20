import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { ERROR_MESSAGES } from '../../common/constants';
import { PrismaService } from '../../config/prisma/prisma.service';
import { SafeUser, SAFE_USER_SELECT } from './dto/user-response.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  toSafeUser(user: User): SafeUser {
    const {
      passwordHash: _passwordHash,
      verifyToken: _verifyToken,
      verifyTokenExp: _verifyTokenExp,
      resetToken: _resetToken,
      resetTokenExp: _resetTokenExp,
      ...safeUser
    } = user;
    return safeUser;
  }

  async findById(id: string): Promise<SafeUser> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: SAFE_USER_SELECT,
    });

    if (!user) {
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findByEmailOrThrow(email: string): Promise<User> {
    const user = await this.findByEmail(email);

    if (!user) {
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);
    }

    return user;
  }

  async ensureEmailAvailable(email: string): Promise<void> {
    const existing = await this.findByEmail(email);

    if (existing) {
      throw new ConflictException(ERROR_MESSAGES.EMAIL_ALREADY_EXISTS);
    }
  }
}
