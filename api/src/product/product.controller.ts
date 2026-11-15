import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { QueryProductDto } from './dto/query-product.dto';
import { IdParamDto } from './dto/id-param.dto';
import { AdminGuard } from '../auth/admin.guard';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UseGuards(AdminGuard)
  create(@Body() createProductDto: CreateProductDto) {
    return this.productService.create(createProductDto);
  }

  @Get()
  findAll(@Query() query: QueryProductDto) {
    return this.productService.findAll(query.page, query.limit, query.search);
  }

  @Get(':id')
  findOne(@Param() { id }: IdParamDto) {
    return this.productService.findOne(id);
  }

  @Get(':id/admin')
  @UseGuards(AdminGuard)
  findOneAdmin(@Param() { id }: IdParamDto) {
    return this.productService.findOne(id, true);
  }

  @Patch(':id')
  @UseGuards(AdminGuard)
  update(@Param() { id }: IdParamDto, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(id, updateProductDto);
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  remove(@Param() { id }: IdParamDto) {
    return this.productService.remove(id);
  }
}
