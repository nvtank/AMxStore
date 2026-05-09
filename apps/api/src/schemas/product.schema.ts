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

  @Prop({ unique: true, index: true })
  slug!: string;

  @Prop()
  sku?: string;

  @Prop()
  description?: string;

  @Prop()
  marketing_description?: string;

  @Prop({ required: true })
  price!: number;

  @Prop()
  sale_price?: number;

  @Prop({ default: 0 })
  stock!: number;

  @Prop({ default: 0 })
  sold_count!: number;

  @Prop({ default: 0 })
  view_count!: number;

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

  @Prop()
  frame_material?: string;

  @Prop()
  string_tension?: string;

  @Prop()
  country?: string;

  @Prop()
  release_year?: number;

  @Prop()
  warranty?: string;

  @Prop({ type: [String], default: [] })
  technologies!: string[];

  @Prop({ default: 0 })
  attack_rating!: number;

  @Prop({ default: 0 })
  defense_rating!: number;

  @Prop({ default: 0 })
  speed_rating!: number;

  @Prop({ default: 0 })
  control_rating!: number;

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
