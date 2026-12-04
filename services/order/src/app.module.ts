import { Module } from '@nestjs/common';
import { SharedAuthModule } from '@lc/shared-auth';
import { PrismaModule } from './prisma/prisma.module';
import { OrderModule } from './order/order.module';
import { CatalogModule } from './catalog/catalog.module';
import { HealthController } from './health.controller';

@Module({
  imports: [SharedAuthModule, PrismaModule, CatalogModule, OrderModule],
  controllers: [HealthController],
})
export class AppModule {}
