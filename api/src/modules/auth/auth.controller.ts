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
import { HttpAdapterHost } from '@nestjs/core';
import { AuthService } from './auth.service.js';
import { type RegisterDto, registerSchema } from './dto/register.dto.js';
import { type LoginDto, loginSchema } from './dto/login.dto.js';
import { AuthGuard } from './guards/auth.guard.js';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import {
  ACCESS_TOKEN_COOKIE,
  accessTokenCookieOptions,
  REFRESH_TOKEN_COOKIE,
  refreshTokenCookieOptions,
  RESET_PASSWORD_TOKEN_EXPIRES_IN_MINUTES,
} from './auth.constants.js';
import {
  type ForgotPasswordDto,
  forgotPasswordSchema,
} from './dto/forgot-password.dto.js';
import {
  type ResetPasswordDto,
  resetPasswordSchema,
} from './dto/reset-password.dto.js';
import { type SafeUser } from '../users/types/safe-user.js';
import { hours, minutes, Throttle } from '@nestjs/throttler';

@Controller({ path: 'auth' })
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly adapterHost: HttpAdapterHost,
  ) {}

  @Throttle({ default: { ttl: hours(1), limit: 5 } })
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

  @Throttle({ default: { ttl: minutes(1), limit: 5 } })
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
  public me(@CurrentUser() user: SafeUser) {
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

  @Throttle({ default: { ttl: minutes(1), limit: 30 } })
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

  @Throttle({ default: { ttl: minutes(15), limit: 3 } })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  public async forgotPassword(
    @Body({ schema: forgotPasswordSchema }) dto: ForgotPasswordDto,
  ) {
    await this.authService.forgotPassword(dto);

    return {
      message: `If an account exists for that email, a reset link is on its way. The link expires in ${RESET_PASSWORD_TOKEN_EXPIRES_IN_MINUTES} minutes.`,
    };
  }

  @Throttle({ default: { ttl: minutes(15), limit: 5 } })
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  public async resetPassword(
    @Body({ schema: resetPasswordSchema }) dto: ResetPasswordDto,
  ) {
    await this.authService.resetPassword(dto);

    return {
      message:
        'Your password has been reset successfully. Use it the next time you log in.',
    };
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
