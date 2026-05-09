import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OrderService } from '../order/order.service';

@Injectable()
export class PaymentSchedulerService {
  constructor(private readonly orderService: OrderService) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async autoConfirmPendingPayments() {
    console.log('🔄 Auto-confirming pending payments...');
    try {
      const result = await this.orderService.autoConfirmPendingPayments();
      if (result.confirmed > 0) {
        console.log(`✅ Auto-confirmed ${result.confirmed} payments:`, result.orderIds);
      } else {
        console.log('ℹ️ No pending payments to confirm');
      }
    } catch (error) {
      console.error('❌ Error auto-confirming payments:', error);
    }
  }
}