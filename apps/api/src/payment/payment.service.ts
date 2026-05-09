import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PayOS } from '@payos/node';

@Injectable()
export class PaymentService {
  private payos: PayOS;
  private readonly logger = new Logger(PaymentService.name);

  constructor(private configService: ConfigService) {
    this.payos = new PayOS({
      clientId: this.configService.get<string>('PAYOS_CLIENT_ID'),
      apiKey: this.configService.get<string>('PAYOS_API_KEY'),
      checksumKey: this.configService.get<string>('PAYOS_CHECKSUM_KEY'),
    });
    this.logger.log('✅ PayOS SDK initialized');
  }

  /**
   * Tạo link thanh toán PayOS
   */
  async createPaymentLink(data: {
    orderCode: number;
    amount: number;
    description: string;
    items: { name: string; quantity: number; price: number }[];
    returnUrl: string;
    cancelUrl: string;
  }) {
    this.logger.log(
      `Creating payment link for order #${data.orderCode} - ${data.amount} VND`,
    );

    const paymentLink = await this.payos.paymentRequests.create({
      orderCode: data.orderCode,
      amount: data.amount,
      description: data.description,
      items: data.items,
      returnUrl: data.returnUrl,
      cancelUrl: data.cancelUrl,
    });

    this.logger.log(
      `Payment link created: ${paymentLink.checkoutUrl}`,
    );

    return paymentLink;
  }

  /**
   * Lấy thông tin thanh toán theo orderCode
   */
  async getPaymentInfo(orderCode: number) {
    return this.payos.paymentRequests.get(orderCode);
  }

  /**
   * Hủy link thanh toán
   */
  async cancelPaymentLink(orderCode: number, reason?: string) {
    return this.payos.paymentRequests.cancel(orderCode, reason);
  }

  /**
   * Xác thực webhook data từ PayOS
   */
  async verifyWebhookData(data: any) {
    return this.payos.webhooks.verify(data);
  }
}
