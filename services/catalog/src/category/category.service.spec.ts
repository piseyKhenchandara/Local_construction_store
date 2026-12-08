import { NotFoundException } from '@nestjs/common';
import { CategoryService } from './category.service';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

function makeService() {
  const prisma = {
    category: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };
  const upload = {
    deleteFile: jest.fn().mockResolvedValue(undefined),
    deleteFiles: jest.fn().mockResolvedValue(undefined),
  };

  const service = new CategoryService(
    prisma as unknown as PrismaService,
    upload as unknown as UploadService,
  );

  return { service, prisma, upload };
}

const IMAGE = 'https://cdn.example.com/categories/tiles.jpg';

function categoryRow(image = IMAGE) {
  return {
    id: 'c1',
    name: 'Tiles',
    image,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    products: [],
  };
}

describe('CategoryService.create', () => {
  it('passes the dto through unchanged', async () => {
    const { service, prisma } = makeService();
    prisma.category.create.mockResolvedValue({ id: 'c1' });

    await service.create({ name: 'Tiles', image: IMAGE });

    expect(prisma.category.create).toHaveBeenCalledWith({
      data: { name: 'Tiles', image: IMAGE },
    });
  });
});

describe('CategoryService.findAll', () => {
  it('orders newest first and includes a product count', async () => {
    const { service, prisma } = makeService();
    prisma.category.findMany.mockResolvedValue([]);

    await service.findAll();

    expect(prisma.category.findMany).toHaveBeenCalledWith({
      include: { _count: { select: { products: true } } },
      orderBy: { createdAt: 'desc' },
    });
  });
});

describe('CategoryService.findOne', () => {
  it('throws NotFoundException for an unknown id', async () => {
    const { service, prisma } = makeService();
    prisma.category.findUnique.mockResolvedValue(null);

    await expect(service.findOne('missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('hides product cost prices from the public response', async () => {
    const { service, prisma } = makeService();
    prisma.category.findUnique.mockResolvedValue(categoryRow());

    await service.findOne('c1');

    const include = prisma.category.findUnique.mock.calls[0][0].include;
    expect(include.products.include.codes).toEqual({ omit: { buyPrice: true } });
  });

  it('exposes cost prices only for admin callers', async () => {
    const { service, prisma } = makeService();
    prisma.category.findUnique.mockResolvedValue(categoryRow());

    await service.findOne('c1', true);

    const include = prisma.category.findUnique.mock.calls[0][0].include;
    expect(include.products.include.codes).toEqual({ omit: { buyPrice: false } });
  });
});

describe('CategoryService.update', () => {
  it('deletes the previous image when a new one is supplied', async () => {
    const { service, prisma, upload } = makeService();
    prisma.category.findUnique.mockResolvedValue(categoryRow('old.jpg'));
    prisma.category.update.mockResolvedValue({});

    await service.update('c1', { image: 'new.jpg' });

    expect(upload.deleteFile).toHaveBeenCalledWith('old.jpg');
  });

  it('keeps the stored image when the value is unchanged', async () => {
    const { service, prisma, upload } = makeService();
    prisma.category.findUnique.mockResolvedValue(categoryRow(IMAGE));
    prisma.category.update.mockResolvedValue({});

    await service.update('c1', { image: IMAGE });

    expect(upload.deleteFile).not.toHaveBeenCalled();
  });

  it('does not touch storage when only the name changes', async () => {
    const { service, prisma, upload } = makeService();
    prisma.category.findUnique.mockResolvedValue(categoryRow());
    prisma.category.update.mockResolvedValue({});

    await service.update('c1', { name: 'Floors' });

    expect(upload.deleteFile).not.toHaveBeenCalled();
  });

  it('rejects an update for an unknown category', async () => {
    const { service, prisma } = makeService();
    prisma.category.findUnique.mockResolvedValue(null);

    await expect(service.update('missing', { name: 'x' })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.category.update).not.toHaveBeenCalled();
  });
});

describe('CategoryService.remove', () => {
  it('deletes the category image before removing the row', async () => {
    const { service, prisma, upload } = makeService();
    prisma.category.findUnique.mockResolvedValue(categoryRow());
    prisma.category.delete.mockResolvedValue({});

    await service.remove('c1');

    expect(upload.deleteFile).toHaveBeenCalledWith(IMAGE);
    expect(prisma.category.delete).toHaveBeenCalledWith({ where: { id: 'c1' } });
  });

  it('refuses to delete an unknown category', async () => {
    const { service, prisma } = makeService();
    prisma.category.findUnique.mockResolvedValue(null);

    await expect(service.remove('missing')).rejects.toBeInstanceOf(NotFoundException);
    expect(prisma.category.delete).not.toHaveBeenCalled();
  });
});
