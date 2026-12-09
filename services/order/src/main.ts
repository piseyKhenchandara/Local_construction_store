// Entry point: validates env, enables validation and CORS, starts the order service on port 4002.
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { requireEnv } from '@lc/shared-auth';

const DEFAULT_PORT = 4002;

async function bootstrap() {
  requireEnv('DATABASE_URL');
  requireEnv('JWT_SECRET');
  requireEnv('CATALOG_SERVICE_URL');

  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? 'http://localhost:3000',
  });
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? DEFAULT_PORT);
  await app.listen(port);
  Logger.log(`order listening on port ${port}`, 'Bootstrap');
}

void bootstrap();
