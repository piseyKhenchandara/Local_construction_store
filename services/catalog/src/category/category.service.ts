import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { UploadService } from '../upload/upload.service';

@Injectable()
export class CategoryService {
  constructor(
    private prisma: PrismaService,
    private upload: UploadService,
  ) {}

  create(dto: CreateCategoryDto) {
    return this.prisma.category.create({ data: dto });
  }

  findAll() {
    return this.prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, includeCost = false) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        products: {
          include: { images: true, codes: { omit: { buyPrice: !includeCost } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!category) throw new NotFoundException('Category not found');
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const existing = await this.findOne(id);
    if (dto.image && dto.image !== existing.image) {
      await this.upload.deleteFile(existing.image);
    }
    return this.prisma.category.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const category = await this.findOne(id);
    await this.upload.deleteFile(category.image);
    return this.prisma.category.delete({ where: { id } });
  }
}
