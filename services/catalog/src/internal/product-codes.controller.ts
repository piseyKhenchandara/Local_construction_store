import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { InternalTokenGuard } from '@lc/shared-auth';
import { PrismaService } from '../prisma/prisma.service';
import { ProductCodePricesQueryDto } from './dto/product-code-prices.dto';

export interface ProductCodePrice {
  productId: string;
  code: string;
  buyPrice: number;
}

/**
 * Service-to-service endpoint. The order service calls this to resolve cost
 * prices, so buy prices never have to travel through the public API and the
 * order service never trusts a client-supplied cost.
 */
@Controller('internal/product-codes')
@UseGuards(InternalTokenGuard)
export class InternalProductCodesController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('prices')
  async findPrices(@Body() dto: ProductCodePricesQueryDto): Promise<{ items: ProductCodePrice[] }> {
    const productIds = [...new Set(dto.items.map((item) => item.productId))];

    const rows = await this.prisma.productCode.findMany({
      where: { productId: { in: productIds } },
      select: { productId: true, code: true, buyPrice: true },
    });

    const wanted = new Set(dto.items.map((item) => `${item.productId}:${item.code}`));
    const items = rows.filter((row) => wanted.has(`${row.productId}:${row.code}`));

    return { items };
  }
}
