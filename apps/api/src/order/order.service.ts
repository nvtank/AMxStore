import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Order,
  OrderDocument,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '../schemas/order.schema';
import { OrderItem, OrderItemDocument } from '../schemas/order-item.schema';
import { Product, ProductDocument } from '../schemas/product.schema';
import { CartService } from '../cart/cart.service';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    @InjectModel(Order.name) private orderModel: Model<OrderDocument>,
    @InjectModel(OrderItem.name)
    private orderItemModel: Model<OrderItemDocument>,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    private cartService: CartService,
  ) {}

  private calculateShippingFee(totalAmount: number): number {
    if (totalAmount >= 2000000) return 0; // Free shipping trên 2 triệu
    if (totalAmount >= 500000) return 20000;
    return 30000;
  }

  /**
   * Tạo orderCode duy nhất cho PayOS (số nguyên, max 9007199254740991)
   */
  private generateOrderCode(): number {
    // Sử dụng timestamp + random để tạo mã duy nhất
    const timestamp = Date.now() % 1000000000; // 9 chữ số
    const random = Math.floor(Math.random() * 1000); // 3 chữ số
    return timestamp * 1000 + random;
  }

  async checkout(
    userId: string,
    checkoutData: {
      shipping_address: string;
      shipping_name: string;
      shipping_phone: string;
      payment_method?: PaymentMethod;
      note?: string;
      voucher_code?: string;
    },
  ) {
    const cart = await this.cartService.getCart(userId);
    if (!cart.items || cart.items.length === 0) {
      throw new BadRequestException('Giỏ hàng trống!');
    }

    // Validate stock and calculate total
    let subtotal = 0;
    const itemsData = [];
    const payosItems: { name: string; quantity: number; price: number }[] = [];

    for (const item of cart.items) {
      const product = item.product as any;

      // Atomic stock check
      const currentProduct = await this.productModel.findById(product._id);
      if (!currentProduct || currentProduct.stock < item.quantity) {
        throw new BadRequestException(
          `Sản phẩm "${product.name}" không đủ số lượng trong kho`,
        );
      }

      const effectivePrice = product.sale_price || product.price;
      subtotal += effectivePrice * item.quantity;

      itemsData.push({
        product: product._id,
        quantity: item.quantity,
        price: effectivePrice,
      });

      payosItems.push({
        name: product.name.substring(0, 256),
        quantity: item.quantity,
        price: effectivePrice,
      });
    }

    const shippingFee = this.calculateShippingFee(subtotal);
    const totalAmount = subtotal + shippingFee;

    const isPayOS = checkoutData.payment_method === 'PAYOS';
    const orderCode = isPayOS ? this.generateOrderCode() : undefined;

    // Create order
    const paymentReference = checkoutData.payment_method === PaymentMethod.BANK_TRANSFER
      ? `VQ-${Date.now()}-${Math.floor(Math.random() * 10000)}`
      : undefined;

    const order = new this.orderModel({
      user: userId,
      total_amount: totalAmount,
      shipping_fee: shippingFee,
      status: OrderStatus.PENDING,
      payment_method: checkoutData.payment_method || PaymentMethod.COD,
      payment_status: PaymentStatus.UNPAID,
      shipping_address: checkoutData.shipping_address,
      shipping_name: checkoutData.shipping_name,
      shipping_phone: checkoutData.shipping_phone,
      note: checkoutData.note,
      voucher_code: checkoutData.voucher_code,
      payment_reference: paymentReference,
      order_code: orderCode,
    });
    const savedOrder = await order.save();

    // Create order items + reduce stock atomically
    for (const item of itemsData) {
      await new this.orderItemModel({
        order: savedOrder._id,
        ...item,
      }).save();

      // Atomic stock reduction
      await this.productModel.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear cart
    await this.cartService.clearCart(userId);

    // Nếu là PayOS, trả về thêm thông tin để frontend tạo payment link
    if (isPayOS) {
      return {
        ...savedOrder.toObject(),
        payos_data: {
          orderCode,
          amount: totalAmount,
          items: payosItems,
        },
      };
    }

    return savedOrder;
  }

  async getUserOrders(userId: string) {
    const orders = await this.orderModel
      .find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();
    return Promise.all(
      orders.map(async (order) => {
        const items = await this.orderItemModel
          .find({ order: order._id })
          .populate('product')
          .lean();
        return { ...order, items };
      }),
    );
  }

  async getOrderDetail(orderId: string, userId?: string) {
    const query: any = { _id: orderId };
    if (userId) query.user = userId;
    const order = await this.orderModel
      .findOne(query)
      .populate('user', 'name email')
      .lean();
    if (!order) throw new BadRequestException('Đơn hàng không tồn tại');
    const items = await this.orderItemModel
      .find({ order: order._id })
      .populate('product')
      .lean();
    return { ...order, items };
  }

  async getAllOrders(status?: string) {
    const query: any = {};
    if (status) query.status = status;

    const orders = await this.orderModel
      .find(query)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    return Promise.all(
      orders.map(async (order) => {
        const items = await this.orderItemModel
          .find({ order: order._id })
          .populate('product', 'name image_url price')
          .lean();
        return { ...order, items };
      }),
    );
  }

  async confirmPayment(userId: string, orderId: string) {
    const order = await this.orderModel.findOne({ _id: orderId, user: userId });
    if (!order) throw new BadRequestException('Đơn hàng không tồn tại');
    if (order.payment_status === PaymentStatus.PAID) {
      return order;
    }
    if (order.payment_method !== PaymentMethod.BANK_TRANSFER) {
      throw new BadRequestException('Chỉ đơn thanh toán chuyển khoản mới có thể xác nhận theo cách này');
    }
    order.payment_status = PaymentStatus.PAID;
    if (order.status === OrderStatus.PENDING) {
      order.status = OrderStatus.PROCESSING;
    }
    return order.save();
  }

  async autoConfirmPendingPayments() {
    const pendingOrders = await this.orderModel.find({
      payment_method: PaymentMethod.BANK_TRANSFER,
      payment_status: PaymentStatus.UNPAID,
      status: OrderStatus.PENDING,
      createdAt: { $lt: new Date(Date.now() - 5 * 60 * 1000) } // 5 minutes ago
    });

    const results = [];
    for (const order of pendingOrders) {
      order.payment_status = PaymentStatus.PAID;
      order.status = OrderStatus.PROCESSING;
      await order.save();
      results.push(order._id);
    }

    return {
      confirmed: results.length,
      orderIds: results
    };
  }

  async handlePaymentWebhook(payload: {
    orderId?: string;
    payment_reference?: string;
    transaction_id?: string;
    status: string;
  }) {
    const order = payload.orderId
      ? await this.orderModel.findById(payload.orderId)
      : await this.orderModel.findOne({ payment_reference: payload.payment_reference });
    if (!order) throw new BadRequestException('Đơn hàng không tồn tại');
    if (payload.status !== 'PAID') {
      throw new BadRequestException('Webhook chưa xác nhận thanh toán');
    }
    if (order.payment_status === PaymentStatus.PAID) {
      return order;
    }
    order.payment_status = PaymentStatus.PAID;
    if (order.status === OrderStatus.PENDING) {
      order.status = OrderStatus.PROCESSING;
    }
    if (payload.transaction_id) {
      order.payment_transaction_id = payload.transaction_id;
    }
    return order.save();
  }

  async updateOrderStatus(orderId: string, status: string) {
    const order = await this.orderModel.findById(orderId);
    if (!order) throw new BadRequestException('Đơn hàng không tồn tại');

    // Validate status transition
    const validTransitions: Record<string, string[]> = {
      PENDING: ['PROCESSING', 'CANCELLED'],
      PROCESSING: ['SHIPPED', 'CANCELLED', 'DELIVERED'],
      SHIPPED: ['DELIVERED'],
      DELIVERED: [],
      CANCELLED: [],
    };

    if (!validTransitions[order.status]?.includes(status)) {
      throw new BadRequestException(
        `Không thể chuyển từ ${order.status} sang ${status}`,
      );
    }

    // If cancelling, restore stock
    if (status === 'CANCELLED') {
      const items = await this.orderItemModel.find({ order: orderId });
      for (const item of items) {
        await this.productModel.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
      }
      order.payment_status = PaymentStatus.REFUNDED;
    }

    // If delivered and COD, mark as paid
    if (status === 'DELIVERED' && order.payment_method === 'COD') {
      order.payment_status = PaymentStatus.PAID;
    }

    order.status = status as OrderStatus;
    return order.save();
  }

  /**
   * Cập nhật trạng thái thanh toán dựa trên orderCode (PayOS)
   */
  async updatePaymentStatus(
    orderCode: number,
    paymentStatus: string,
  ) {
    this.logger.log(
      `Updating payment status for orderCode=${orderCode} to ${paymentStatus}`,
    );

    const order = await this.orderModel.findOne({ order_code: orderCode });
    if (!order) {
      this.logger.warn(`Order with orderCode=${orderCode} not found`);
      return null;
    }

    order.payment_status = paymentStatus as PaymentStatus;

    // Nếu đã thanh toán, tự động chuyển sang PROCESSING
    if (paymentStatus === 'PAID' && order.status === OrderStatus.PENDING) {
      order.status = OrderStatus.PROCESSING;
    }

    const saved = await order.save();
    this.logger.log(
      `Order ${order._id} updated: payment_status=${paymentStatus}, status=${order.status}`,
    );
    return saved;
  }

  /**
   * Lưu thông tin thanh toán vào đơn hàng
   */
  async savePaymentDetails(orderId: string, checkoutUrl: string, qrCode: string) {
    return this.orderModel.findByIdAndUpdate(
      orderId,
      { checkout_url: checkoutUrl, qr_code: qrCode },

      { returnDocument: 'after' },
    );
  }

  async cancelOrder(orderId: string, userId: string) {
    const order = await this.orderModel.findOne({ _id: orderId, user: userId });
    if (!order) throw new BadRequestException('Đơn hàng không tồn tại');
    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('Chỉ có thể hủy đơn hàng đang chờ xử lý');
    }
    return this.updateOrderStatus(orderId, 'CANCELLED');
  }
}
