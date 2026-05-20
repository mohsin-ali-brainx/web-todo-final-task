import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { Prisma, User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import {
  ERROR_MESSAGES,
  SECURITY,
  SUCCESS_MESSAGES,
  TOKEN_EXPIRY,
} from '../../common/constants';
import { hashToken } from '../../common/utils/token-hash.util';
import { PrismaService } from '../../config/prisma/prisma.service';
import { CategoriesService } from '../categories/categories.service';
import { MailService } from '../mail/mail.service';
import { SafeUser } from '../users/dto/user-response.dto';
import { UsersService } from '../users/users.service';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResendVerificationDto } from './dto/resend-verification.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SignupDto } from './dto/signup.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import {
  AccessTokenPayload,
  AuthResponse,
  AuthTokens,
  MessageResponse,
  RefreshTokenPayload,
  SignupResponse,
} from './interfaces/auth.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly categoriesService: CategoriesService,
    private readonly mailService: MailService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async signup(dto: SignupDto): Promise<SignupResponse> {
    const email = dto.email.toLowerCase().trim();
    await this.usersService.ensureEmailAvailable(email);

    const passwordHash = await bcrypt.hash(
      dto.password,
      SECURITY.BCRYPT_ROUNDS,
    );
    const verifyToken = uuidv4();
    const verifyTokenExp = new Date(Date.now() + TOKEN_EXPIRY.VERIFY_EMAIL_MS);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name.trim(),
        email,
        passwordHash,
        verifyToken,
        verifyTokenExp,
      },
    });

    await this.categoriesService.ensureDefaultCategories(user.id);

    void this.mailService.sendVerificationEmail(user.email, verifyToken);

    return {
      user: this.usersService.toSafeUser(user),
      message: SUCCESS_MESSAGES.SIGNUP_COMPLETE,
    };
  }

  async loginWithUser(user: User): Promise<AuthResponse> {
    if (!user.isVerified) {
      throw new ForbiddenException(ERROR_MESSAGES.EMAIL_NOT_VERIFIED);
    }

    const safeUser = this.usersService.toSafeUser(user);
    const tokens = await this.generateTokens(user);

    return {
      user: safeUser,
      ...tokens,
    };
  }

  async validateUserCredentials(
    email: string,
    password: string,
  ): Promise<User> {
    const user = await this.usersService.findByEmail(email.toLowerCase().trim());

    if (!user) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }

    return user;
  }

  async verifyEmail(dto: VerifyEmailDto): Promise<AuthResponse> {
    const token = dto.token.trim();
    const user = await this.prisma.user.findFirst({
      where: { verifyToken: token },
    });

    if (!user || !user.verifyTokenExp || user.verifyTokenExp < new Date()) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_VERIFY_TOKEN);
    }

    if (user.isVerified) {
      const safeUser = this.usersService.toSafeUser(user);
      const tokens = await this.generateTokens(user);
      return {
        user: safeUser,
        ...tokens,
      };
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    });

    void this.mailService.sendWelcomeEmail(
      updatedUser.email,
      updatedUser.name,
    );

    const safeUser = this.usersService.toSafeUser(updatedUser);
    const tokens = await this.generateTokens(updatedUser);

    return {
      user: safeUser,
      ...tokens,
    };
  }

  async resendVerification(
    dto: ResendVerificationDto,
  ): Promise<MessageResponse> {
    const user = await this.usersService.findByEmail(
      dto.email.toLowerCase().trim(),
    );

    if (!user) {
      return { message: SUCCESS_MESSAGES.VERIFICATION_RESENT };
    }

    if (user.isVerified) {
      throw new BadRequestException(ERROR_MESSAGES.EMAIL_ALREADY_VERIFIED);
    }

    const verifyToken = uuidv4();
    const verifyTokenExp = new Date(Date.now() + TOKEN_EXPIRY.VERIFY_EMAIL_MS);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        verifyToken,
        verifyTokenExp,
      },
    });

    void this.mailService.sendVerificationEmail(user.email, verifyToken);

    return { message: SUCCESS_MESSAGES.VERIFICATION_RESENT };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<MessageResponse> {
    const user = await this.usersService.findByEmail(
      dto.email.toLowerCase().trim(),
    );

    if (user) {
      const resetToken = uuidv4();
      const resetTokenExp = new Date(Date.now() + TOKEN_EXPIRY.RESET_PASSWORD_MS);

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          resetToken,
          resetTokenExp,
        },
      });

      void this.mailService.sendPasswordResetEmail(user.email, resetToken);
    }

    return { message: SUCCESS_MESSAGES.RESET_EMAIL_SENT };
  }

  async resetPassword(dto: ResetPasswordDto): Promise<MessageResponse> {
    const user = await this.prisma.user.findFirst({
      where: { resetToken: dto.token },
    });

    if (!user || !user.resetTokenExp || user.resetTokenExp < new Date()) {
      throw new BadRequestException(ERROR_MESSAGES.INVALID_RESET_TOKEN);
    }

    const passwordHash = await bcrypt.hash(
      dto.password,
      SECURITY.BCRYPT_ROUNDS,
    );

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          resetToken: null,
          resetTokenExp: null,
        },
      }),
      this.revokeAllUserRefreshTokens(user.id),
    ]);

    return { message: SUCCESS_MESSAGES.PASSWORD_RESET };
  }

  async logout(refreshToken: string): Promise<MessageResponse> {
    const jti = await this.extractRefreshJti(refreshToken);

    if (jti) {
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash: hashToken(jti), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    return { message: SUCCESS_MESSAGES.LOGGED_OUT };
  }

  async getMe(userId: string): Promise<SafeUser> {
    return this.usersService.findById(userId);
  }

  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    let payload: RefreshTokenPayload;

    try {
      payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        refreshToken,
        {
          secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        },
      );
    } catch {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_REFRESH_TOKEN);
    }

    if (payload.type !== 'refresh' || !payload.jti) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_REFRESH_TOKEN);
    }

    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(payload.jti) },
    });

    if (
      !stored ||
      stored.revokedAt ||
      stored.expiresAt < new Date() ||
      stored.userId !== payload.sub
    ) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_REFRESH_TOKEN);
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_REFRESH_TOKEN);
    }

    return this.generateTokens(user);
  }

  private async generateTokens(user: User): Promise<AuthTokens> {
    const accessPayload: AccessTokenPayload = {
      sub: user.id,
      email: user.email,
    };

    const jti = uuidv4();
    const refreshPayload: RefreshTokenPayload = {
      sub: user.id,
      email: user.email,
      type: 'refresh',
      jti,
    };

    const accessExpiresIn = this.configService.getOrThrow<string>(
      'JWT_EXPIRES_IN',
    ) as JwtSignOptions['expiresIn'];
    const refreshExpiresIn = this.configService.getOrThrow<string>(
      'JWT_REFRESH_EXPIRES_IN',
    ) as JwtSignOptions['expiresIn'];

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(accessPayload, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
        expiresIn: accessExpiresIn,
      }),
      this.jwtService.signAsync(refreshPayload, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: refreshExpiresIn,
      }),
    ]);

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: hashToken(jti),
        userId: user.id,
        expiresAt: this.getRefreshTokenExpiry(),
      },
    });

    await this.prisma.refreshToken.deleteMany({
      where: {
        userId: user.id,
        OR: [{ expiresAt: { lt: new Date() } }, { revokedAt: { not: null } }],
      },
    });

    return { accessToken, refreshToken };
  }

  private getRefreshTokenExpiry(): Date {
    const duration = this.configService.getOrThrow<string>(
      'JWT_REFRESH_EXPIRES_IN',
    );
    return new Date(Date.now() + this.parseDurationToMs(duration));
  }

  private parseDurationToMs(duration: string): number {
    const match = /^(\d+)([smhd])$/.exec(duration.trim());

    if (!match) {
      return this.parseDurationToMs(TOKEN_EXPIRY.REFRESH_TOKEN);
    }

    const value = Number(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return this.parseDurationToMs(TOKEN_EXPIRY.REFRESH_TOKEN);
    }
  }

  private async extractRefreshJti(
    refreshToken: string,
  ): Promise<string | null> {
    try {
      const payload = await this.jwtService.verifyAsync<RefreshTokenPayload>(
        refreshToken,
        {
          secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        },
      );
      return payload.jti ?? null;
    } catch {
      return null;
    }
  }

  private revokeAllUserRefreshTokens(
    userId: string,
  ): Prisma.PrismaPromise<Prisma.BatchPayload> {
    return this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
