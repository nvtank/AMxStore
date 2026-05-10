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
  Inject,
  forwardRef,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { JwtAuthGuard } from '../auth/auth.controller';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { PaymentService } from '../payment/payment.service';
import { ConfigService } from '@nestjs/config';

@Controller('orders')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    @Inject(forwardRef(() => PaymentService))
    private readonly paymentService: PaymentService,
    private readonly configService: ConfigService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async checkout(@Request() req: any, @Body() body: any) {
    const order: any = await this.orderService.checkout(req.user._id, body);

    // Nếu là PAYOS, tạo payment link
    if (body.payment_method === 'PAYOS' && order.payos_data) {
      const frontendUrl =
        this.configService.get<string>('CORS_ORIGIN') ||
        'http://localhost:5173';

      const paymentLink = await this.paymentService.createPaymentLink({
        orderCode: order.payos_data.orderCode,
        amount: order.payos_data.amount,
        description: `DH${order.payos_data.orderCode}`,
        items: order.payos_data.items,
        returnUrl: `${frontendUrl}/payment-result`,
        cancelUrl: `${frontendUrl}/payment-result`,
      });

      // Lưu thông tin thanh toán vào order
      const updatedOrder = await this.orderService.savePaymentDetails(
        order._id.toString(),
        paymentLink.checkoutUrl,
        paymentLink.qrCode,
      );

      if (!updatedOrder) {
        throw new Error('Không thể cập nhật thông tin thanh toán cho đơn hàng');
      }

      return {
        ...(updatedOrder.toObject ? updatedOrder.toObject() : updatedOrder),
        checkout_url: paymentLink.checkoutUrl,
        qr_code: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(paymentLink.qrCode)}`,
      };
    }

    return order;
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get()
  getAllOrders(@Query('status') status?: string) {
    return this.orderService.getAllOrders(status);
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

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('auto-confirm-payments')
  autoConfirmPendingPayments() {
    return this.orderService.autoConfirmPendingPayments();
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.orderService.updateOrderStatus(id, status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get()
  getAllOrders(@Query('status') status?: string) {
    return this.orderService.getAllOrders(status);
  }
}
