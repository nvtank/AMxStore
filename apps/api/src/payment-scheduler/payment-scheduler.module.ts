import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { PaymentSchedulerService } from './payment-scheduler.service';
import { OrderModule } from '../order/order.module';

@Module({
  imports: [ScheduleModule.forRoot(), OrderModule],
  providers: [PaymentSchedulerService],
  exports: [PaymentSchedulerService],
})
export class PaymentSchedulerModule {}