import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Review, ReviewDocument } from '../schemas/review.schema';
import { OrderItem, OrderItemDocument } from '../schemas/order-item.schema';

@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    @InjectModel(OrderItem.name)
    private orderItemModel: Model<OrderItemDocument>,
  ) {}

  async create(
    userId: string,
    data: {
      productId: string;
      rating: number;
      comment?: string;
      images?: string[];
      orderId?: string;
    },
  ) {
    // Check verified purchase
    let isVerified = false;
    if (data.orderId) {
      const orderItem = await this.orderItemModel.findOne({
        order: data.orderId,
        product: data.productId,
      });
      if (orderItem) isVerified = true;
      // Check duplicate
      const existing = await this.reviewModel.findOne({
        user: userId,
        product: data.productId,
        order: data.orderId,
      });
      if (existing)
        throw new BadRequestException(
          'Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi',
        );
    }

    return new this.reviewModel({
      user: userId,
      product: data.productId,
      order: data.orderId,
      rating: data.rating,
      comment: data.comment,
      images: data.images || [],
      isVerifiedPurchase: isVerified,
    }).save();
  }

  async getByProduct(
    productId: string,
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
  ) {
    const skip = (page - 1) * limit;
    const sort: any = sortBy === 'rating' ? { rating: -1 } : { createdAt: -1 };
    const reviews = await this.reviewModel
      .find({ product: productId, isApproved: true })
      .populate('user', 'name')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean();
    const total = await this.reviewModel.countDocuments({
      product: productId,
      isApproved: true,
    });
    return { data: reviews, total, page, totalPages: Math.ceil(total / limit) };
  }

  async likeReview(reviewId: string) {
    return this.reviewModel.findByIdAndUpdate(
      reviewId,
      { $inc: { likes: 1 } },
      { returnDocument: 'after' },
    );
  }

  async dislikeReview(reviewId: string) {
    return this.reviewModel.findByIdAndUpdate(
      reviewId,
      { $inc: { dislikes: 1 } },
      { returnDocument: 'after' },
    );
  }

  async deleteReview(reviewId: string, userId?: string) {
    const query: any = { _id: reviewId };
    if (userId) query.user = userId;
    const deleted = await this.reviewModel.findOneAndDelete(query);
    if (!deleted) throw new NotFoundException('Đánh giá không tồn tại');
    return { message: 'Đã xoá đánh giá' };
  }

  async moderateReview(reviewId: string, isApproved: boolean) {
    return this.reviewModel.findByIdAndUpdate(
      reviewId,
      { isApproved },
      { returnDocument: 'after' },
    );
  }

  async getAllReviews(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const reviews = await this.reviewModel
      .find()
      .populate('user', 'name email')
      .populate('product', 'name image_url')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
    const total = await this.reviewModel.countDocuments();
    return { data: reviews, total, page, totalPages: Math.ceil(total / limit) };
  }
}
