import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export type OrderDocument = Order & Document;

@Schema({ timestamps: true })
export class Order {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  user!: mongoose.Types.ObjectId;

  @Prop({ required: true })
  total_amount!: number;

  @Prop({ default: 'PENDING' })
  status!: string;
}

export const OrderSchema = SchemaFactory.createForClass(Order);
