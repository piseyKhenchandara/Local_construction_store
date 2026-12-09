// REST routes for /api/order: public create and list, admin-only full view.
import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { AdminGuard } from '@lc/shared-auth';

@Controller('order')
export class OrderController {
  constructor(private orderService: OrderService) {}

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.orderService.create(dto);
  }

  // Public: customers see all orders; restrict to admin when user auth is added
  @Get()
  findAll() {
    return this.orderService.findAll();
  }

  @UseGuards(AdminGuard)
  @Get('admin')
  findAllAdmin() {
    return this.orderService.findAllAdmin();
  }
}
