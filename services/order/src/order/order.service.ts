// Business logic: fetches cost prices from catalog, then saves the order and its lines.
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CatalogClient } from '../catalog/catalog.client';
import { buyPriceOf, toBuyPriceMap } from '../catalog/price-lookup';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalog: CatalogClient,
  ) {}

  async create(dto: CreateOrderDto) {
    if (dto.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    // Buy prices live in the catalog database, so they are fetched from the
    // catalog service. The client-supplied total is never used to derive cost.
    const prices = await this.catalog.findBuyPrices(
      dto.items.map((item) => ({ productId: item.productId, code: item.code })),
    );
    const priceMap = toBuyPriceMap(prices);

    return this.prisma.order.create({
      data: {
        total: dto.total,
        items: {
          create: dto.items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            productImage: item.productImage,
            code: item.code,
            price: item.price,
            currency: item.currency ?? 'USD',
            qty: item.qty,
            buyPrice: buyPriceOf(priceMap, item.productId, item.code),
          })),
        },
      },
      include: { items: { omit: { buyPrice: true } } },
    });
  }

  findAll() {
    return this.prisma.order.findMany({
      include: { items: { omit: { buyPrice: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAllAdmin() {
    return this.prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
