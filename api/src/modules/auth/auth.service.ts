import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Mailer } from '@nestjs/mail';
import bcrypt from 'bcrypt';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { UsersService } from '../users/users.service.js';
import { type RegisterDto } from './dto/register.dto.js';
import { type LoginDto } from './dto/login.dto.js';
import {
  ACCESS_TOKEN_EXPIRES_IN_MINUTES,
  REFRESH_TOKEN_EXPIRES_IN_DAYS,
  RESET_PASSWORD_TOKEN_EXPIRES_IN_MINUTES,
} from './auth.constants.js';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenPayload } from './types/jwt-payload.js';
import { ForgotPasswordDto } from './dto/forgot-password.dto.js';
import { ResetPasswordDto } from './dto/reset-password.dto.js';
import { ResetPasswordMail } from './mails/reset-password.mail.js';
import { Env } from '../../core/config/env.schema.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService<Env, true>,
    private readonly mailer: Mailer,
  ) {}

  public async register(dto: RegisterDto) {
    const createdUser = await this.usersService.create(dto);

    return await this.generateAndSaveTokens(createdUser.id);
  }

  public async login(dto: LoginDto) {
    const foundUser = await this.usersService.findByEmailWithPassword(
      dto.email,
    );

    if (!foundUser) {
      throw new UnauthorizedException('Invalid email or password!');
    }

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      foundUser.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password!');
    }

    return await this.generateAndSaveTokens(foundUser.id);
  }

  public async logout(refreshToken: string) {
    let payload: RefreshTokenPayload;

    try {
      payload = await this.verifyRefreshToken(refreshToken);
    } catch (error) {
      return;
    }

    await this.usersService.update(payload.sub, { refreshTokenHash: null });
  }

  public async refresh(refreshToken: string) {
    let payload: RefreshTokenPayload;

    try {
      payload = await this.verifyRefreshToken(refreshToken);
    } catch (error) {
      throw new UnauthorizedException();
    }

    const userId = payload.sub;

    const tokens = await this.generateTokens(userId);

    const oldRefreshTokenHash = this.hashRefreshToken(refreshToken);

    const newRefreshTokenHash = this.hashRefreshToken(tokens.refreshToken);

    const rotatedRefreshTokenHash =
      await this.usersService.updateRefreshTokenHash(
        userId,
        oldRefreshTokenHash,
        newRefreshTokenHash,
      );

    if (!rotatedRefreshTokenHash) {
      await this.usersService.update(userId, { refreshTokenHash: null });

      throw new UnauthorizedException();
    }

    return tokens;
  }

  public async forgotPassword(dto: ForgotPasswordDto) {
    const foundUser = await this.usersService.findByEmail(dto.email);

    if (!foundUser) return;

    const resetPasswordToken = randomBytes(32).toString('hex');

    const resetPasswordTokenHash =
      this.hashResetPasswordToken(resetPasswordToken);

    const resetPasswordTokenExpiresAt = new Date(
      Date.now() + 1000 * 60 * RESET_PASSWORD_TOKEN_EXPIRES_IN_MINUTES,
    );

    await this.usersService.update(foundUser.id, {
      resetPasswordTokenHash,
      resetPasswordTokenExpiresAt,
    });

    const resetUrl = new URL(
      '/reset-password',
      this.configService.get('WEB_URL', { infer: true }),
    );

    resetUrl.searchParams.set('token', resetPasswordToken);

    await this.mailer.send(ResetPasswordMail, {
      to: { name: foundUser.name, address: foundUser.email },
      data: {
        name: foundUser.name,
        resetUrl: resetUrl.toString(),
        expiresInMinutes: RESET_PASSWORD_TOKEN_EXPIRES_IN_MINUTES,
      },
    });
  }

  public async resetPassword(dto: ResetPasswordDto) {
    const resetPasswordTokenHash = this.hashResetPasswordToken(dto.token);

    const passwordHash = await this.usersService.hashPassword(dto.newPassword);

    const updatedUser = await this.usersService.resetPasswordByToken(
      resetPasswordTokenHash,
      passwordHash,
    );

    if (!updatedUser) {
      throw new BadRequestException('Invalid or expired link!');
    }
  }

  private async generateAndSaveTokens(userId: number) {
    const { accessToken, refreshToken } = await this.generateTokens(userId);

    const newRefreshTokenHash = this.hashRefreshToken(refreshToken);

    const updatedUser = await this.usersService.update(userId, {
      refreshTokenHash: newRefreshTokenHash,
    });

    if (!updatedUser) {
      throw new UnauthorizedException();
    }

    return { accessToken, refreshToken, user: updatedUser };
  }

  private async generateTokens(userId: number) {
    const accessToken = await this.jwtService.signAsync(
      { sub: userId },
      {
        expiresIn: `${ACCESS_TOKEN_EXPIRES_IN_MINUTES}m`,
      },
    );

    const jti = randomUUID();

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: userId,
        jti,
      },
      {
        secret: this.configService.get('REFRESH_JWT_SECRET', { infer: true }),
        expiresIn: `${REFRESH_TOKEN_EXPIRES_IN_DAYS}d`,
      },
    );

    return { accessToken, refreshToken };
  }

  private hashRefreshToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private async verifyRefreshToken(token: string) {
    return await this.jwtService.verifyAsync<RefreshTokenPayload>(token, {
      secret: this.configService.get('REFRESH_JWT_SECRET', { infer: true }),
    });
  }

  private hashResetPasswordToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
