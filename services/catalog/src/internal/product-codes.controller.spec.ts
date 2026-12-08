import { InternalProductCodesController } from './product-codes.controller';
import { PrismaService } from '../prisma/prisma.service';

/**
 * The internal price endpoint is the contract the order service depends on, so
 * its behaviour is pinned here: which rows are requested, which are returned,
 * and the fact that cost prices are the only thing it exposes.
 */
function makeController() {
  const prisma = {
    productCode: { findMany: jest.fn() },
  };
  const controller = new InternalProductCodesController(prisma as unknown as PrismaService);
  return { controller, prisma };
}

describe('InternalProductCodesController.findPrices', () => {
  it('returns the requested product/code pairs', async () => {
    const { controller, prisma } = makeController();
    prisma.productCode.findMany.mockResolvedValue([
      { productId: 'p1', code: 'A', buyPrice: 10 },
    ]);

    const result = await controller.findPrices({ items: [{ productId: 'p1', code: 'A' }] });

    expect(result).toEqual({ items: [{ productId: 'p1', code: 'A', buyPrice: 10 }] });
  });

  it('asks for each product id only once', async () => {
    const { controller, prisma } = makeController();
    prisma.productCode.findMany.mockResolvedValue([]);

    await controller.findPrices({
      items: [
        { productId: 'p1', code: 'A' },
        { productId: 'p1', code: 'B' },
        { productId: 'p2', code: 'A' },
      ],
    });

    expect(prisma.productCode.findMany.mock.calls[0][0].where).toEqual({
      productId: { in: ['p1', 'p2'] },
    });
  });

  it('selects only the columns the contract needs', async () => {
    const { controller, prisma } = makeController();
    prisma.productCode.findMany.mockResolvedValue([]);

    await controller.findPrices({ items: [{ productId: 'p1', code: 'A' }] });

    expect(prisma.productCode.findMany.mock.calls[0][0].select).toEqual({
      productId: true,
      code: true,
      buyPrice: true,
    });
  });

  it('drops rows the caller did not ask for', async () => {
    const { controller, prisma } = makeController();
    prisma.productCode.findMany.mockResolvedValue([
      { productId: 'p1', code: 'A', buyPrice: 10 },
      { productId: 'p1', code: 'B', buyPrice: 20 },
    ]);

    const result = await controller.findPrices({ items: [{ productId: 'p1', code: 'A' }] });

    expect(result.items).toEqual([{ productId: 'p1', code: 'A', buyPrice: 10 }]);
  });

  it('matches codes exactly rather than by prefix', async () => {
    const { controller, prisma } = makeController();
    prisma.productCode.findMany.mockResolvedValue([
      { productId: 'p1', code: '1.5m', buyPrice: 10 },
    ]);

    const result = await controller.findPrices({ items: [{ productId: 'p1', code: '1.5' }] });

    expect(result.items).toEqual([]);
  });

  it('returns an empty list when nothing matches', async () => {
    const { controller, prisma } = makeController();
    prisma.productCode.findMany.mockResolvedValue([]);

    await expect(
      controller.findPrices({ items: [{ productId: 'missing', code: 'X' }] }),
    ).resolves.toEqual({ items: [] });
  });

  it('keeps a zero cost price instead of treating it as missing', async () => {
    const { controller, prisma } = makeController();
    prisma.productCode.findMany.mockResolvedValue([
      { productId: 'p1', code: 'A', buyPrice: 0 },
    ]);

    const result = await controller.findPrices({ items: [{ productId: 'p1', code: 'A' }] });

    expect(result.items).toEqual([{ productId: 'p1', code: 'A', buyPrice: 0 }]);
  });
});
