import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { createHash, randomUUID } from 'node:crypto';
import { UsersService } from '../users/users.service.js';
import { type RegisterDto } from './dto/register.dto.js';
import { type LoginDto } from './dto/login.dto.js';
import {
  ACCESS_TOKEN_EXPIRES_IN,
  REFRESH_TOKEN_EXPIRES_IN,
} from './auth.constants.js';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenPayload } from './types/jwt-payload.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  public async register(dto: RegisterDto) {
    const createdUser = await this.usersService.create(dto);

    return await this.generateAndSaveTokens(createdUser.id);
  }

  public async login(dto: LoginDto) {
    const foundUser = await this.usersService.findByEmail(dto.email);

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

    const foundRefreshTokenHash = await this.usersService.findRefreshTokenHash(
      payload.sub,
    );

    if (!foundRefreshTokenHash) {
      throw new UnauthorizedException();
    }

    const refreshTokenHash = this.hashRefreshToken(refreshToken);

    if (foundRefreshTokenHash !== refreshTokenHash) {
      throw new UnauthorizedException();
    }

    return await this.generateAndSaveTokens(payload.sub);
  }

  private async generateAndSaveTokens(userId: number) {
    const accessToken = await this.jwtService.signAsync(
      { sub: userId },
      {
        expiresIn: ACCESS_TOKEN_EXPIRES_IN,
      },
    );

    const jti = randomUUID();

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: userId,
        jti,
      },
      {
        secret: this.configService.get<string>('REFRESH_JWT_SECRET'),
        expiresIn: REFRESH_TOKEN_EXPIRES_IN,
      },
    );

    const newRefreshTokenHash = this.hashRefreshToken(refreshToken);

    const updatedUser = await this.usersService.update(userId, {
      refreshTokenHash: newRefreshTokenHash,
    });

    if (!updatedUser) {
      throw new UnauthorizedException();
    }

    return { accessToken, refreshToken, user: updatedUser };
  }

  private hashRefreshToken(refreshToken: string) {
    return createHash('sha256').update(refreshToken).digest('hex');
  }

  private async verifyRefreshToken(refreshToken: string) {
    return await this.jwtService.verifyAsync<RefreshTokenPayload>(
      refreshToken,
      {
        secret: this.configService.get<string>('REFRESH_JWT_SECRET'),
      },
    );
  }
}
