import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export type OrderDocument = Order & Document;

export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
  COD = 'COD',
  PAYOS = 'PAYOS',
  VNPAY = 'VNPAY',
  MOMO = 'MOMO',
  BANK_TRANSFER = 'BANK_TRANSFER',
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
  REFUNDED = 'REFUNDED',
}

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  user!: mongoose.Types.ObjectId;

  @Prop({ required: true })
  total_amount!: number;

  @Prop({ default: 0 })
  shipping_fee!: number;

  @Prop({ default: 0 })
  discount_amount!: number;

  @Prop({ type: String, enum: OrderStatus, default: OrderStatus.PENDING })
  status!: OrderStatus;

  @Prop({ type: String, enum: PaymentMethod, default: PaymentMethod.COD })
  payment_method!: PaymentMethod;

  @Prop({ type: String, enum: PaymentStatus, default: PaymentStatus.UNPAID })
  payment_status!: PaymentStatus;

  @Prop()
  shipping_address!: string;

  @Prop()
  shipping_name!: string;

  @Prop()
  shipping_phone!: string;

  @Prop()
  note?: string;

  @Prop()
  voucher_code?: string;

  @Prop()
  payment_reference?: string;

  @Prop()
  payment_transaction_id?: string;

  @Prop({ type: Number, unique: true, sparse: true })
  order_code?: number;

  @Prop()
  checkout_url?: string;

  @Prop()
  qr_code?: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
OrderSchema.index({ user: 1, createdAt: -1 });
OrderSchema.index({ status: 1 });
