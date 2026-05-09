import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { randomUUID } from 'crypto';
import mongoose, { Document } from 'mongoose';

export type ProductDocument = Product & Document;

@Schema({ timestamps: true })
export class Product {
  @Prop({ unique: true, index: true, default: () => `SP-${randomUUID()}` })
  idsanpham!: string;

  @Prop({ required: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  price!: number;

  @Prop()
  sale_price?: number;

  @Prop({ default: 0 })
  stock!: number;

  @Prop()
  skill_level?: string;

  @Prop()
  brand?: string;

  @Prop()
  image_url?: string;

  @Prop({ type: [String], default: [] })
  images!: string[];

  @Prop()
  weight?: string;

  @Prop()
  grip_size?: string;

  @Prop()
  balance_point?: string;

  @Prop()
  shaft_flexibility?: string;

  @Prop()
  max_tension?: number;

  @Prop({ default: true })
  is_active!: boolean;

  @Prop({ default: false })
  is_hot!: boolean;

  @Prop({ default: false })
  is_new!: boolean;

  @Prop({ type: [String], default: [] })
  tags!: string[];

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Category' })
  category!: mongoose.Types.ObjectId;
}

export const ProductSchema = SchemaFactory.createForClass(Product);

// Text index for full-text search
ProductSchema.index({ name: 'text', description: 'text', brand: 'text' });
// Compound index for common queries
ProductSchema.index({ category: 1, brand: 1, price: 1 });
ProductSchema.index({ is_active: 1, is_hot: 1 });
