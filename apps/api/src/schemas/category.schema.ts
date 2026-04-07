import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export type CategoryDocument = Category & Document;

@Schema({ timestamps: true })
export class Category {
  @Prop({ required: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop({ required: true, unique: true })
  slug!: string;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null })
  parent?: mongoose.Types.ObjectId;

  @Prop()
  image_url?: string;

  @Prop({ default: 0 })
  order!: number;

  @Prop({ default: true })
  isActive!: boolean;
}

export const CategorySchema = SchemaFactory.createForClass(Category);
CategorySchema.index({ parent: 1 });
CategorySchema.index({ slug: 1 });
