import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cart, CartDocument } from '../schemas/cart.schema';
import { Product, ProductDocument } from '../schemas/product.schema';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  private async getCartDoc(userId: string) {
    let cart = await this.cartModel
      .findOne({ user: userId })
      .populate('items.product')
      .exec();
    if (!cart) {
      cart = new this.cartModel({ user: userId, items: [] });
      await cart.save();
    }
    return cart;
  }

  async getCart(userId: string) {
    const cart = await this.cartModel
      .findOne({ user: userId })
      .populate('items.product')
      .lean();
      
    if (!cart) {
      const newCart = new this.cartModel({ user: userId, items: [] });
      await newCart.save();
      return { ...newCart.toObject(), total_price: 0, total_amount: 0 };
    }

    let total_price = 0;
    const formattedItems = cart.items.map((item: any) => {
      const product = item.product;
      const price = product ? (product.sale_price || product.price || 0) : 0;
      total_price += price * item.quantity;
      return { ...item, price };
    });

    return { 
      ...cart, 
      items: formattedItems,
      total_price, 
      total_amount: total_price 
    };
  }

  async addItem(userId: string, productId: string, quantity: number = 1) {
    // Validate stock
    const product = await this.productModel.findById(productId);
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');
    if (product.stock <= 0)
      throw new BadRequestException('Sản phẩm đã hết hàng');

    const cart = await this.getCartDoc(userId);
    const existingItem = cart.items.find(
      (item) => item.product._id.toString() === productId || (item.product as any)._id?.toString() === productId,
    );

    if (existingItem) {
      const newQty = existingItem.quantity + quantity;
      if (newQty > product.stock) {
        throw new BadRequestException(
          `Chỉ còn ${product.stock} sản phẩm trong kho`,
        );
      }
      existingItem.quantity = newQty;
    } else {
      if (quantity > product.stock) {
        throw new BadRequestException(
          `Chỉ còn ${product.stock} sản phẩm trong kho`,
        );
      }
      cart.items.push({ product: productId as any, quantity });
    }

    await cart.save();
    return this.getCart(userId);
  }

  async updateItemQuantity(
    userId: string,
    productId: string,
    quantity: number,
  ) {
    if (quantity <= 0) {
      return this.removeItem(userId, productId);
    }

    const product = await this.productModel.findById(productId);
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');
    if (quantity > product.stock) {
      throw new BadRequestException(
        `Chỉ còn ${product.stock} sản phẩm trong kho`,
      );
    }

    const cart = await this.getCartDoc(userId);
    const item = cart.items.find(
      (item) => item.product._id.toString() === productId || (item.product as any)._id?.toString() === productId,
    );
    if (!item) throw new NotFoundException('Sản phẩm không có trong giỏ hàng');

    item.quantity = quantity;
    await cart.save();
    return this.getCart(userId);
  }

  async removeItem(userId: string, productId: string) {
    const cart = await this.getCartDoc(userId);
    cart.items = cart.items.filter(
      (item) => item.product._id.toString() !== productId && (item.product as any)._id?.toString() !== productId,
    );
    await cart.save();
    return this.getCart(userId);
  }

  async mergeCart(
    userId: string,
    localItems: { productId: string; quantity: number }[],
  ) {
    const cart = await this.getCartDoc(userId);

    for (const localItem of localItems) {
      const existingItem = cart.items.find(
        (item) => item.product._id.toString() === localItem.productId || (item.product as any)._id?.toString() === localItem.productId,
      );

      if (existingItem) {
        existingItem.quantity = Math.max(
          existingItem.quantity,
          localItem.quantity,
        );
      } else {
        cart.items.push({
          product: localItem.productId as any,
          quantity: localItem.quantity,
        });
      }
    }

    await cart.save();
    return this.getCart(userId);
  }

  async clearCart(userId: string) {
    const cart = await this.getCartDoc(userId);
    cart.items = [];
    await cart.save();
    return this.getCart(userId);
  }
}
