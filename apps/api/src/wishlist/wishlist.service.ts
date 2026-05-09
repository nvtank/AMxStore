import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Wishlist, WishlistDocument } from '../schemas/wishlist.schema';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name) private wishlistModel: Model<WishlistDocument>,
  ) {}

  async getWishlist(userId: string) {
    const wishlist = await this.wishlistModel
      .findOneAndUpdate(
        { user: userId },
        { $setOnInsert: { user: userId, products: [] } },
        { returnDocument: 'after', upsert: true },
      )
      .populate('products')
      .lean();
    return wishlist;
  }

  async toggleProduct(userId: string, productId: string) {
    const wishlist = await this.wishlistModel.findOne({ user: userId });
    if (!wishlist) {
      await new this.wishlistModel({
        user: userId,
        products: [productId],
      }).save();
      return { added: true };
    }
    const idx = wishlist.products.findIndex((p) => p.toString() === productId);
    if (idx > -1) {
      wishlist.products.splice(idx, 1);
      await wishlist.save();
      return { added: false };
    } else {
      wishlist.products.push(productId as any);
      await wishlist.save();
      return { added: true };
    }
  }

  async isInWishlist(userId: string, productId: string) {
    const wishlist = await this.wishlistModel.findOne({ user: userId });
    return wishlist
      ? wishlist.products.some((p) => p.toString() === productId)
      : false;
  }
}
