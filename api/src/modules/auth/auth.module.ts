import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { UsersModule } from '../users/users.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { ResetPasswordMail } from './mails/reset-password.mail.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, ResetPasswordMail],
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('ACCESS_JWT_SECRET'),
      }),
    }),
  ],
})
export class AuthModule {}
