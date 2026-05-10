import { Module, Logger } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { ProductsModule } from './product/products.module';
import { CartModule } from './cart/cart.module';
import { OrderModule } from './order/order.module';
import { ReviewModule } from './review/review.module';
import { VoucherModule } from './voucher/voucher.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { PaymentSchedulerModule } from './payment-scheduler/payment-scheduler.module';
import { PaymentModule } from './payment/payment.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
        connectionFactory: (connection) => {
          if (connection.readyState === 1) {
            Logger.log(
              '🚀 Đã kết nối thành công tới MongoDB!',
              'MongooseModule',
            );
          }
          connection.on('connected', () => {
            Logger.log(
              '🚀 Đã kết nối thành công tới MongoDB!',
              'MongooseModule',
            );
          });
          connection.on('error', (err: any) => {
            Logger.error('❌ Lỗi kết nối MongoDB:', err, 'MongooseModule');
          });
          return connection;
        },
      }),
    }),
    AuthModule,
    ProductsModule,
    CartModule,
    OrderModule,
    ReviewModule,
    VoucherModule,
    WishlistModule,
    PaymentSchedulerModule,
    PaymentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
