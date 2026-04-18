import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cart, CartDocument } from '../schemas/cart.schema';

@Injectable()
export class CartService {
  constructor(@InjectModel(Cart.name) private cartModel: Model<CartDocument>) {}

  async getCart(userId: string) {
    let cart = await this.cartModel.findOne({ user: userId }).populate('items.product').exec();
    if (!cart) {
      cart = new this.cartModel({ user: userId, items: [] });
      await cart.save();
    }
    return cart;
  }

  async addItem(userId: string, productId: string, quantity: number = 1) {
    const cart = await this.getCart(userId);
    const existingItem = cart.items.find(item => item.product._id.toString() === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ product: productId as any, quantity });
    }
    
    return cart.save();
  }

  async removeItem(userId: string, productId: string) {
    const cart = await this.getCart(userId);
    cart.items = cart.items.filter(item => item.product._id.toString() !== productId);
    return cart.save();
  }
}
