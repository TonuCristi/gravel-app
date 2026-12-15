import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import {
  StandardSchemaValidationPipe,
  UnprocessableEntityException,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { Env } from './core/config/env.schema.js';
import { API_PREFIX, API_VERSION } from './core/config/app.constants.js';

async function bootstrap() {
  const app = await NestFactory.create<NestNodeApplication>(
    AppModule,
    new NodeAdapter(),
  );

  const config = app.get(ConfigService<Env, true>);

  app.setGlobalPrefix(API_PREFIX);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: API_VERSION,
  });
  app.enableCors({
    origin: config.get('CORS_ORIGIN', { infer: true }), // indicates the origin that is allowed to make requests the server and read its responses
    credentials: true, // allows the origin to send cookies and receive cookies
  });
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      exceptionFactory: (issues) =>
        new UnprocessableEntityException(issues[0].message),
    }),
  );
  app.useSecurityHeaders();

  if (config.get('NODE_ENV', { infer: true }) !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Gravel')
      .setDescription('The Gravel API')
      .setVersion('1.0')
      .build();
    const documentFactory = () =>
      SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, documentFactory);
  }

  await app.listen(config.get('PORT', { infer: true }));
}
await bootstrap();
