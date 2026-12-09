// GET /api/health: reports healthy only when the orders database answers.
import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', service: 'order' };
    } catch {
      throw new ServiceUnavailableException({ status: 'unavailable', service: 'order' });
    }
  }
}
