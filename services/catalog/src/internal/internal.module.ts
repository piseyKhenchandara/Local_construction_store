import { Module } from '@nestjs/common';
import { InternalProductCodesController } from './product-codes.controller';

@Module({
  controllers: [InternalProductCodesController],
})
export class InternalModule {}
