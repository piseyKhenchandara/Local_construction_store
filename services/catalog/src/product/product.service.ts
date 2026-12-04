import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../prisma/prisma.service';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class ProductService {
  constructor(
    private prisma: PrismaService,
    private upload: UploadService,
  ) {}

  create(dto: CreateProductDto) {
    const { images, codes, ...data } = dto;
    return this.prisma.product.create({
      data: {
        ...data,
        codes: codes?.length ? { create: codes } : undefined,
        images: images?.length ? { create: images.map((url) => ({ url })) } : undefined,
      },
      include: { images: true, codes: true },
    });
  }

  findAll(page: number = 1, limit: number = 10, search?: string) {
    return this.prisma.product.findMany({
      where: search ? { name: { contains: search, mode: 'insensitive' } } : undefined,
      include: { images: true, codes: { omit: { buyPrice: true } } },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: string, includeCost = false) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { images: true, codes: { omit: { buyPrice: !includeCost } } },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.findOne(id);
    const { images, codes, ...data } = dto;

    if (images) {
      const oldUrls = existing.images.map((img) => img.url);
      const removedUrls = oldUrls.filter((url) => !images.includes(url));
      if (removedUrls.length) {
        await this.upload.deleteFiles(removedUrls);
      }
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...data,
        codes: codes
          ? { deleteMany: {}, create: codes }
          : undefined,
        images: images
          ? { deleteMany: {}, create: images.map((url) => ({ url })) }
          : undefined,
      },
      include: { images: true, codes: true },
    });
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    const urls = product.images.map((img) => img.url);
    if (urls.length) {
      await this.upload.deleteFiles(urls);
    }
    return this.prisma.product.delete({ where: { id } });
  }
}
