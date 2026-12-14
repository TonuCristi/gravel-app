import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module.js';
import { ConfigModule } from '@nestjs/config';
import {
  FileMailTransport,
  FileTemplateEngine,
  MailModule,
} from '@nestjs/mail';
import { join } from 'node:path';
import { PrismaModule } from './core/prisma/prisma.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { LoggerMiddleware } from './core/middleware/logger.middleware.js';
import { PostsModule } from './modules/posts/posts.module.js';
import { envSchema } from './core/config/env.schema.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema,
      cache: true,
    }),
    PrismaModule,
    MailModule.forRoot({
      transport: new FileMailTransport({ directory: 'var/mail' }),
      templates: new FileTemplateEngine({
        dir: join(import.meta.dirname, 'core/mail/templates'),
        layout: 'layout',
        cache: process.env.NODE_ENV === 'production',
      }),
      from: process.env.EMAIL_FROM,
    }),
    UsersModule,
    AuthModule,
    PostsModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('auth');
  }
}
