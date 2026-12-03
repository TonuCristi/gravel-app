import {
  Body,
  Controller,
  Cookies,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { type RegisterDto, registerSchema } from './dto/register.dto.js';
import { type LoginDto, loginSchema } from './dto/login.dto.js';
import { HttpAdapterHost } from '@nestjs/core';
import { AuthGuard } from './guards/auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { type User } from '../../generated/prisma/client.js';
import {
  ACCESS_TOKEN_COOKIE,
  accessTokenCookieOptions,
  REFRESH_TOKEN_COOKIE,
  refreshTokenCookieOptions,
} from './auth.constants.js';

@Controller({ path: 'auth' })
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly adapterHost: HttpAdapterHost,
  ) {}

  @Post('register')
  public async register(
    @Body({ schema: registerSchema }) dto: RegisterDto,
    @Res({ passthrough: true }) res: unknown,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.register(dto);

    this.setAuthCookies(res, accessToken, refreshToken);

    return { user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  public async login(
    @Body({ schema: loginSchema }) dto: LoginDto,
    @Res({ passthrough: true }) res: unknown,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.login(dto);

    this.setAuthCookies(res, accessToken, refreshToken);

    return { user };
  }

  @Get('me')
  @UseGuards(AuthGuard)
  public me(@CurrentUser() user: User) {
    return { user };
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  public async logout(
    @Res({ passthrough: true }) res: unknown,
    @Cookies(REFRESH_TOKEN_COOKIE) refreshToken: string,
  ) {
    this.clearCookies(res);

    if (!refreshToken) return;

    await this.authService.logout(refreshToken);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.NO_CONTENT)
  public async refresh(
    @Res({ passthrough: true }) res: unknown,
    @Cookies(REFRESH_TOKEN_COOKIE) refreshToken: string,
  ) {
    if (!refreshToken) {
      throw new UnauthorizedException();
    }

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
      await this.authService.refresh(refreshToken);

    this.setAuthCookies(res, newAccessToken, newRefreshToken);
  }

  private setAuthCookies(
    res: unknown,
    accessToken: string,
    refreshToken: string,
  ) {
    this.adapterHost.httpAdapter.setCookie(
      res,
      ACCESS_TOKEN_COOKIE,
      accessToken,
      accessTokenCookieOptions,
    );

    this.adapterHost.httpAdapter.setCookie(
      res,
      REFRESH_TOKEN_COOKIE,
      refreshToken,
      refreshTokenCookieOptions,
    );
  }

  private clearCookies(res: unknown) {
    const {
      maxAge: accessTokenCookieMaxAge,
      ...clearAccessTokenCookieOptions
    } = accessTokenCookieOptions;

    const {
      maxAge: refreshTokenCookieMaxAge,
      ...clearRefreshTokenCookieOptions
    } = refreshTokenCookieOptions;

    this.adapterHost.httpAdapter.clearCookie(
      res,
      ACCESS_TOKEN_COOKIE,
      clearAccessTokenCookieOptions,
    );

    this.adapterHost.httpAdapter.clearCookie(
      res,
      REFRESH_TOKEN_COOKIE,
      clearRefreshTokenCookieOptions,
    );
  }
}
