// Provides CatalogClient so other modules can call the catalog service.
import { Module } from '@nestjs/common';
import { CatalogClient } from './catalog.client';

@Module({
  providers: [CatalogClient],
  exports: [CatalogClient],
})
export class CatalogModule {}
