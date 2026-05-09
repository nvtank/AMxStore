import {
  Controller,
  Post,
  Body,
  Logger,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import { OrderService } from '../order/order.service';

@Controller('payment')
export class PaymentController {
  private readonly logger = new Logger(PaymentController.name);

  constructor(
    private readonly paymentService: PaymentService,
    @Inject(forwardRef(() => OrderService))
    private readonly orderService: OrderService,
  ) {}

  /**
   * Webhook nhận thông tin thanh toán từ PayOS
   * URL: POST /payment/webhook
   */
  @Post('webhook')
  async handleWebhook(@Body() body: any) {
    this.logger.log(`Received webhook: ${JSON.stringify(body)}`);

    try {
      // Xác thực webhook data
      const webhookData = await this.paymentService.verifyWebhookData(body);
      this.logger.log(`Webhook verified: ${JSON.stringify(webhookData)}`);

      if (body.code === '00' && body.success) {
        const { orderCode } = body.data;

        this.logger.log(
          `Payment success for orderCode=${orderCode}`,
        );

        // Cập nhật trạng thái thanh toán của đơn hàng
        await this.orderService.updatePaymentStatus(orderCode, 'PAID');
      }

      return { success: true };
    } catch (error) {
      this.logger.error(`Webhook error: ${error}`);
      return { success: false };
    }
  }

  /**
   * Xác nhận thanh toán từ client (sau khi redirect về từ PayOS)
   * Frontend gọi API này để verify kết quả thanh toán
   */
  @Post('verify')
  async verifyPayment(
    @Body() body: { orderCode: number },
  ) {
    this.logger.log(`Verifying payment for orderCode=${body.orderCode}`);

    try {
      const paymentInfo = await this.paymentService.getPaymentInfo(
        body.orderCode,
      );

      this.logger.log(
        `Payment info: status=${paymentInfo.status}`,
      );

      if (paymentInfo.status === 'PAID') {
        await this.orderService.updatePaymentStatus(body.orderCode, 'PAID');
      }

      return {
        success: true,
        status: paymentInfo.status,
        data: paymentInfo,
      };
    } catch (error) {
      this.logger.error(`Verify error: ${error}`);
      return { success: false, error: 'Không thể xác thực thanh toán' };
    }
  }
}
