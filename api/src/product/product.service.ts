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
    const { images, ...data } = dto;
    return this.prisma.product.create({
      data: {
        ...data,
        images: images?.length ? { create: images.map((url) => ({ url })) } : undefined,
      },
      include: { images: true },
    });
  }

  findAll(page: number = 1, limit: number = 10) {
    return this.prisma.product.findMany({
      include: { images: true },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { images: true },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.findOne(id);
    const { images, ...data } = dto;

    if (images) {
      const oldUrls = existing.images.map((img) => img.url);
      const removedUrls = oldUrls.filter((url) => !images.includes(url));
      if (removedUrls.length) {
        await this.upload.deleteFiles(removedUrls);
      }
    }


    /* ❯ what ? so why dont'you write  :

  data : {name : data.name?? existing.nme}

Because that's worse. Here's why:

PartialType makes every field optional. Prisma's update only updates fields you pass. If data.name is undefined (user didn't send it), Prisma ignores it — keeps existing value untouched.

Your suggestion:
data: { name: data.name ?? existing.name }

This always sends every field to Prisma, even unchanged ones. Extra DB writes for nothing. And if you miss one field, you introduce a bug.

...data spread + Prisma partial update is the correct pattern. It's not laziness — it's how Prisma is designed to work.
 */

    return this.prisma.product.update({
      where: { id },
      data: {
        
        ...data,
        images: images
          ? {
              deleteMany: {},
              create: images.map((url) => ({ url })),
            }
          : undefined,
      },
      include: { images: true },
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
