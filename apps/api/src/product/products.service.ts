import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';
import { Review, ReviewDocument } from '../schemas/review.schema';
import { OrderItem, OrderItemDocument } from '../schemas/order-item.schema';
import { ProductFilterDto } from './dto/product-filter.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    @InjectModel(OrderItem.name) private orderItemModel: Model<OrderItemDocument>,
  ) {}

  async findAll(filters: ProductFilterDto) {
    const query: any = { is_active: true };

    if (filters.category) {
      // Assuming we need to look up category by name or just use ID if category is populated
      // A more complex aggregation would be needed, but for now we filter simply
      // query['category.name'] = filters.category;
    }
    if (filters.brand) {
      query.brand = filters.brand;
    }
    if (filters.minPrice || filters.maxPrice) {
      query.price = {};
      if (filters.minPrice) query.price.$gte = filters.minPrice;
      if (filters.maxPrice) query.price.$lte = filters.maxPrice;
    }
    if (filters.skillLevel) {
      query.skill_level = filters.skillLevel;
    }
    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const sortOptions: any = {};
    if (filters.sortBy) {
      sortOptions[filters.sortBy] = filters.sortOrder === 'asc' ? 1 : -1;
    }

    const count = await this.productModel.countDocuments(query);
    const products = await this.productModel
      .find(query)
      .populate('category')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean();

    const productsWithRating = await Promise.all(
      products.map(async (product: any) => {
        const reviews = await this.reviewModel.find({ product: product._id }).lean();
        const averageRating = reviews.length > 0
          ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          : 0;
        return {
          ...product,
          averageRating,
          reviewCount: reviews.length,
          reviews,
        };
      }),
    );

    return {
      data: productsWithRating,
      total: count,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    };
  }

  async findOne(id: string) {
    const product: any = await this.productModel
      .findOne({ _id: id, is_active: true })
      .populate('category')
      .lean();

    if (!product) throw new Error('Product not found');

    const reviews = await this.reviewModel
      .find({ product: product._id })
      .populate('user', 'name email')
      .lean();

    const averageRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return {
      ...product,
      averageRating,
      reviewCount: reviews.length,
      reviews,
    };
  }

  async getTrending(limit: number = 10) {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    // Simplified trending logic for Mongoose: Just returning top active products
    // (Could be improved with aggregations on OrderItems)
    const products = await this.productModel
      .find({ is_active: true })
      .limit(limit)
      .lean();

    return products;
  }

  async create(createProductDto: any) {
    const createdProduct = new this.productModel(createProductDto);
    return createdProduct.save();
  }

  async update(id: string, updateProductDto: any) {
    return this.productModel.findByIdAndUpdate(id, updateProductDto, { new: true }).exec();
  }

  async remove(id: string) {
    return this.productModel.findByIdAndUpdate(id, { is_active: false }, { new: true }).exec();
  }
}