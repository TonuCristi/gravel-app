import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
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
import { Env, envSchema } from './core/config/env.schema.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema,
      cache: true,
    }),
    PrismaModule,
    MailModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        transport: new FileMailTransport({ directory: 'var/mail' }),
        templates: new FileTemplateEngine({
          dir: join(import.meta.dirname, 'core/mail/templates'),
          layout: 'layout',
          cache: config.get('NODE_ENV', { infer: true }) === 'production',
        }),
        from: config.get('EMAIL_FROM', { infer: true }),
      }),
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
