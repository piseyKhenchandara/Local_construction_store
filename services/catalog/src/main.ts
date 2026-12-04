import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { requireEnv } from '@lc/shared-auth';

const DEFAULT_PORT = 4001;

async function bootstrap() {
  // Fail fast: a catalog instance without a database URL is useless.
  requireEnv('DATABASE_URL');
  requireEnv('JWT_SECRET');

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
  Logger.log(`catalog listening on port ${port}`, 'Bootstrap');
}

void bootstrap();
