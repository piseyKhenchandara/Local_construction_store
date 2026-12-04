import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Readiness probe. Returns 503 when the database is unreachable so the
   * orchestrator and monitoring can tell a live process from a working one.
   */
  @Get()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', service: 'catalog' };
    } catch {
      throw new ServiceUnavailableException({ status: 'unavailable', service: 'catalog' });
    }
  }
}
