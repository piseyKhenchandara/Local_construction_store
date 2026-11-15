import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrderService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateOrderDto) {
    // Buy price is read from the database, never trusted from the client.
    const codes = await this.prisma.productCode.findMany({
      where: { productId: { in: dto.items.map((item) => item.productId) } },
      select: { productId: true, code: true, buyPrice: true },
    });
    const buyPriceOf = (productId: string, code: string) =>
      codes.find((c) => c.productId === productId && c.code === code)?.buyPrice ?? 0;

    return this.prisma.order.create({
      data: {
        total: dto.total,
        items: {
          create: dto.items.map((item) => ({
            ...item,
            buyPrice: buyPriceOf(item.productId, item.code),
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
