import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  UseGuards,
  Request,
  Param,
  Query,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { JwtAuthGuard } from '../auth/auth.controller';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';

@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  checkout(@Request() req: any, @Body() body: any) {
    return this.orderService.checkout(req.user._id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-orders')
  getUserOrders(@Request() req: any) {
    return this.orderService.getUserOrders(req.user._id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-orders/:id')
  getOrderDetail(@Param('id') id: string, @Request() req: any) {
    return this.orderService.getOrderDetail(id, req.user._id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/cancel')
  cancelOrder(@Param('id') id: string, @Request() req: any) {
    return this.orderService.cancelOrder(id, req.user._id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/confirm-payment')
  confirmPayment(@Param('id') id: string, @Request() req: any) {
    return this.orderService.confirmPayment(req.user._id, id);
  }

  @Post('webhook/payment')
  paymentWebhook(@Body() body: any) {
    return this.orderService.handlePaymentWebhook(body);
  }

  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @Post('auto-confirm-payments')
  autoConfirmPendingPayments() {
    return this.orderService.autoConfirmPendingPayments();
  }

  @UseGuards(RolesGuard)
  @Roles('ADMIN')
  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.orderService.updateOrderStatus(id, status);
  }
}
