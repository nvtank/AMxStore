import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Order, OrderDocument } from '../schemas/order.schema';
import { OrderItem, OrderItemDocument } from '../schemas/order-item.schema';
import { CartService } from '../cart/cart.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(OrderItem.name) private orderItemModel: Model<OrderItemDocument>,
    private cartService: CartService,
  ) {}

  async checkout(userId: string) {
    const cart = await this.cartService.getCart(userId);
    if (!cart.items || cart.items.length === 0) {
      throw new BadRequestException('Giỏ hàng trống!');
    }

    // Calculate total
    let totalAmount = 0;
    const itemsData = cart.items.map(item => {
      const product = item.product as any;
      totalAmount += product.price * item.quantity;
      return {
        product: product._id,
        quantity: item.quantity,
        price: product.price,
      };
    });

    const order = new this.orderModel({
      user: userId,
      total_amount: totalAmount,
      status: 'PENDING',
    });
    const savedOrder = await order.save();

    for (const item of itemsData) {
      await new this.orderItemModel({
        order: savedOrder._id,
        ...item,
      }).save();
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    return savedOrder;
  }

  async getUserOrders(userId: string) {
    const orders = await this.orderModel.find({ user: userId }).sort({ createdAt: -1 }).lean();
    return Promise.all(orders.map(async (order) => {
      const items = await this.orderItemModel.find({ order: order._id }).populate('product').lean();
      return { ...order, items };
    }));
  }

  async getAllOrders() {
    const orders = await this.orderModel.find().populate('user', 'name email').sort({ createdAt: -1 }).lean();
    return Promise.all(orders.map(async (order) => {
      const items = await this.orderItemModel.find({ order: order._id }).populate('product').lean();
      return { ...order, items };
    }));
  }

  async updateOrderStatus(orderId: string, status: string) {
    return this.orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
  }
}
