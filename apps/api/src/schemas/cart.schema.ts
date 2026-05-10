import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

export type CartDocument = Cart & Document;

@Schema({ timestamps: true })
export class Cart {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  user!: mongoose.Types.ObjectId;

  @Prop([
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, required: true, default: 1 },
    },
  ])
  items!: { product: mongoose.Types.ObjectId; quantity: number }[];
}

const CartSchema = SchemaFactory.createForClass(Cart);

CartSchema.virtual('total_price').get(function() {
  if (!this.items) return 0;
  return this.items.reduce((total, item: any) => {
    const product = item.product as any;
    if (!product || typeof product !== 'object') return total;
    const price = product.sale_price || product.price || 0;
    return total + (price * item.quantity);
  }, 0);
});

CartSchema.virtual('total_amount').get(function() {
  if (!this.items) return 0;
  return this.items.reduce((total, item: any) => {
    const product = item.product as any;
    if (!product || typeof product !== 'object') return total;
    const price = product.sale_price || product.price || 0;
    return total + (price * item.quantity);
  }, 0);
});

// We can't easily add virtuals to nested items via SchemaFactory.createForClass(Cart) 
// if they are not a separate schema. But we can transform the document in the service or 
// add it to the toJSON transform.

CartSchema.set('toJSON', { 
  virtuals: true,
  transform: (doc, ret) => {
    if (ret.items) {
      ret.items = ret.items.map((item: any) => {
        if (item.product && typeof item.product === 'object') {
          item.price = item.product.sale_price || item.product.price || 0;
        } else {
          item.price = 0;
        }
        return item;
      });
    }
    return ret;
  }
});
CartSchema.set('toObject', { virtuals: true });

export { CartSchema };

