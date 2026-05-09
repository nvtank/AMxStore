import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export type VoucherDocument = Voucher & Document;

export enum VoucherType {
  PERCENT = 'PERCENT',
  FIXED = 'FIXED',
}

@Schema({ timestamps: true })
export class Voucher {
  @Prop({ required: true, unique: true })
  code!: string;

  @Prop({ type: String, enum: VoucherType, required: true })
  type!: VoucherType;

  @Prop({ required: true })
  value!: number; // percent (0-100) or fixed amount

  @Prop({ default: 0 })
  min_order_amount!: number;

  @Prop()
  max_discount?: number; // max discount for percent type

  @Prop()
  expiry_date?: Date;

  @Prop({ default: -1 })
  usage_limit!: number; // -1 = unlimited

  @Prop({ default: 1 })
  per_user_limit!: number;

  @Prop({ default: 0 })
  used_count!: number;

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    default: [],
  })
  used_by!: mongoose.Types.ObjectId[];

  @Prop({ default: true })
  isActive!: boolean;

  @Prop()
  description?: string;
}

export const VoucherSchema = SchemaFactory.createForClass(Voucher);
