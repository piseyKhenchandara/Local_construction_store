import { Module } from '@nestjs/common';
import { SharedAuthModule } from '@lc/shared-auth';
import { PrismaModule } from './prisma/prisma.module';
import { ProductModule } from './product/product.module';
import { CategoryModule } from './category/category.module';
import { UploadModule } from './upload/upload.module';
import { HealthController } from './health.controller';
import { InternalModule } from './internal/internal.module';

@Module({
  imports: [
    SharedAuthModule,
    PrismaModule,
    ProductModule,
    CategoryModule,
    UploadModule,
    InternalModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
