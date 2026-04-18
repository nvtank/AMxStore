import { Controller, Get, Post, Body, Put, UseGuards, Request, Param } from '@nestjs/common';
import { OrderService } from './order.service';
import { JwtAuthGuard } from '../auth/auth.controller';
import { RolesGuard } from '../product/products.controller';

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  checkout(@Request() req: any) {
    return this.orderService.checkout(req.user._id);
  }

  @Get('my-orders')
  getUserOrders(@Request() req: any) {
    return this.orderService.getUserOrders(req.user._id);
  }

  @UseGuards(RolesGuard)
  @Get()
  getAllOrders() {
    return this.orderService.getAllOrders();
  }

  @UseGuards(RolesGuard)
  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.orderService.updateOrderStatus(id, status);
  }
}
