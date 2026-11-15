import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { IdParamDto } from '../product/dto/id-param.dto';
import { AdminGuard } from '../auth/admin.guard';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @UseGuards(AdminGuard)
  create(@Body() dto: CreateCategoryDto) {
    return this.categoryService.create(dto);
  }

  @Get()
  findAll() {
    return this.categoryService.findAll();
  }

  @Get(':id')
  findOne(@Param() { id }: IdParamDto) {
    return this.categoryService.findOne(id);
  }

  @Get(':id/admin')
  @UseGuards(AdminGuard)
  findOneAdmin(@Param() { id }: IdParamDto) {
    return this.categoryService.findOne(id, true);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  update(@Param() { id }: IdParamDto, @Body() dto: UpdateCategoryDto) {
    return this.categoryService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param() { id }: IdParamDto) {
    return this.categoryService.remove(id);
  }
}
