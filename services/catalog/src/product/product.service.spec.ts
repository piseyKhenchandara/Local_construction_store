import { NotFoundException } from '@nestjs/common';
import { ProductService } from './product.service';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

type ProductRecord = {
  id: string;
  name: string;
  categoryId: string | null;
  createdAt: Date;
  updatedAt: Date;
  images: { id: string; url: string; productId: string }[];
  codes: { id: string; code: string; price: number; currency: string; productId: string }[];
};

function makeService() {
  const prisma = {
    product: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };
  const upload = {
    deleteFiles: jest.fn().mockResolvedValue(undefined),
    deleteFile: jest.fn().mockResolvedValue(undefined),
  };

  const service = new ProductService(
    prisma as unknown as PrismaService,
    upload as unknown as UploadService,
  );

  return { service, prisma, upload };
}

function productWithImages(id: string, urls: string[]): ProductRecord {
  return {
    id,
    name: 'Pipe',
    categoryId: null,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    images: urls.map((url, index) => ({ id: `${id}-img-${index}`, url, productId: id })),
    codes: [],
  };
}

describe('ProductService.create', () => {
  it('creates codes and images when both are provided', async () => {
    const { service, prisma } = makeService();
    prisma.product.create.mockResolvedValue({ id: 'p1' });

    await service.create({
      name: 'Pipe',
      codes: [{ code: '1.5m', price: 10, buyPrice: 7 }],
      images: ['a.jpg'],
      categoryId: 'c1',
    });

    expect(prisma.product.create).toHaveBeenCalledWith({
      data: {
        name: 'Pipe',
        categoryId: 'c1',
        codes: { create: [{ code: '1.5m', price: 10, buyPrice: 7 }] },
        images: { create: [{ url: 'a.jpg' }] },
      },
      include: { images: true, codes: true },
    });
  });

  it('omits empty code and image arrays instead of creating nothing', async () => {
    const { service, prisma } = makeService();
    prisma.product.create.mockResolvedValue({ id: 'p1' });

    await service.create({ name: 'Pipe', codes: [], images: [] });

    const { data } = prisma.product.create.mock.calls[0][0];
    expect(data.codes).toBeUndefined();
    expect(data.images).toBeUndefined();
  });
});

describe('ProductService.findAll', () => {
  it('defaults to the first page with a bounded page size', async () => {
    const { service, prisma } = makeService();
    prisma.product.findMany.mockResolvedValue([]);

    await service.findAll();

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0, take: 10, orderBy: { createdAt: 'desc' } }),
    );
  });

  it('converts a page number into an offset', async () => {
    const { service, prisma } = makeService();
    prisma.product.findMany.mockResolvedValue([]);

    await service.findAll(3, 20);

    expect(prisma.product.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 40, take: 20 }),
    );
  });

  it('applies a case-insensitive name search and no filter when search is blank', async () => {
    const { service, prisma } = makeService();
    prisma.product.findMany.mockResolvedValue([]);

    await service.findAll(1, 10, 'pipe');
    expect(prisma.product.findMany.mock.calls[0][0].where).toEqual({
      name: { contains: 'pipe', mode: 'insensitive' },
    });

    await service.findAll(1, 10);
    expect(prisma.product.findMany.mock.calls[1][0].where).toBeUndefined();
  });

  it('never returns cost prices to a public listing', async () => {
    const { service, prisma } = makeService();
    prisma.product.findMany.mockResolvedValue([]);

    await service.findAll();

    expect(prisma.product.findMany.mock.calls[0][0].include.codes).toEqual({
      omit: { buyPrice: true },
    });
  });
});

describe('ProductService.findOne', () => {
  it('throws NotFoundException when the product does not exist', async () => {
    const { service, prisma } = makeService();
    prisma.product.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('hides cost prices by default and includes them for admin callers', async () => {
    const { service, prisma } = makeService();
    prisma.product.findUnique.mockResolvedValue(productWithImages('p1', ['a.jpg']));

    await service.findOne('p1');
    expect(prisma.product.findUnique.mock.calls[0][0].include.codes).toEqual({
      omit: { buyPrice: true },
    });

    await service.findOne('p1', true);
    expect(prisma.product.findUnique.mock.calls[1][0].include.codes).toEqual({
      omit: { buyPrice: false },
    });
  });
});

describe('ProductService.update', () => {
  it('deletes only the images that were removed', async () => {
    const { service, prisma, upload } = makeService();
    prisma.product.findUnique.mockResolvedValue(productWithImages('p1', ['a.jpg', 'b.jpg']));
    prisma.product.update.mockResolvedValue({});

    await service.update('p1', { images: ['b.jpg', 'c.jpg'] });

    expect(upload.deleteFiles).toHaveBeenCalledWith(['a.jpg']);
  });

  it('skips storage cleanup when no image was removed', async () => {
    const { service, prisma, upload } = makeService();
    prisma.product.findUnique.mockResolvedValue(productWithImages('p1', ['a.jpg']));
    prisma.product.update.mockResolvedValue({});

    await service.update('p1', { images: ['a.jpg'] });

    expect(upload.deleteFiles).not.toHaveBeenCalled();
  });

  it('rejects an update for a product that does not exist', async () => {
    const { service, prisma } = makeService();
    prisma.product.findUnique.mockResolvedValue(null);

    await expect(service.update('missing', { name: 'x' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.product.update).not.toHaveBeenCalled();
  });

  it('replaces codes instead of appending when codes are supplied', async () => {
    const { service, prisma } = makeService();
    prisma.product.findUnique.mockResolvedValue(productWithImages('p1', []));
    prisma.product.update.mockResolvedValue({});

    await service.update('p1', { codes: [{ code: 'A', price: 1 }] });

    expect(prisma.product.update.mock.calls[0][0].data.codes).toEqual({
      deleteMany: {},
      create: [{ code: 'A', price: 1 }],
    });
  });
});

describe('ProductService.remove', () => {
  it('deletes every stored image before deleting the product', async () => {
    const { service, prisma, upload } = makeService();
    prisma.product.findUnique.mockResolvedValue(
      productWithImages('p1', ['a.jpg', 'b.jpg']),
    );
    prisma.product.delete.mockResolvedValue({});

    await service.remove('p1');

    expect(upload.deleteFiles).toHaveBeenCalledWith(['a.jpg', 'b.jpg']);
    expect(prisma.product.delete).toHaveBeenCalledWith({ where: { id: 'p1' } });
  });

  it('does not call storage when the product has no images', async () => {
    const { service, prisma, upload } = makeService();
    prisma.product.findUnique.mockResolvedValue(productWithImages('p1', []));
    prisma.product.delete.mockResolvedValue({});

    await service.remove('p1');

    expect(upload.deleteFiles).not.toHaveBeenCalled();
  });

  it('refuses to delete a product that does not exist', async () => {
    const { service, prisma } = makeService();
    prisma.product.findUnique.mockResolvedValue(null);

    await expect(service.remove('missing')).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.product.delete).not.toHaveBeenCalled();
  });
});
