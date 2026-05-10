import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import mongoose, { Model } from 'mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';
import { Review, ReviewDocument } from '../schemas/review.schema';
import { OrderItem, OrderItemDocument } from '../schemas/order-item.schema';
import { ProductFilterDto } from './dto/product-filter.dto';
import { ProductAdminFilterDto } from './dto/product-admin-filter.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    @InjectModel(OrderItem.name)
    private orderItemModel: Model<OrderItemDocument>,
  ) {}

  private buildQuery(filters: ProductFilterDto, defaultActive?: boolean) {
    const query: any = {};

    if (defaultActive !== undefined) {
      query.is_active = defaultActive;
    }

    if (filters.category) {
      query.category = filters.category;
    }
    if (filters.brand) {
      query.brand = {
        $in: Array.isArray(filters.brand) ? filters.brand : [filters.brand],
      };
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
        { brand: { $regex: filters.search, $options: 'i' } },
      ];
    }
    if (filters.isHot) query.is_hot = true;
    if (filters.isNew) query.is_new = true;

    return query;
  }

  private buildPagination(filters: ProductFilterDto) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const sortOptions: any = {};
    if (filters.sortBy) {
      sortOptions[filters.sortBy] = filters.sortOrder === 'asc' ? 1 : -1;
    } else {
      sortOptions.createdAt = -1; // Trả lại sort desc
    }

    return { page, limit, skip, sortOptions };
  }

  private async enrichWithRatings(products: any[]) {
    return Promise.all(
      products.map(async (product: any) => {
        const reviews = await this.reviewModel
          .find({ product: product._id })
          .lean();
        const averageRating =
          reviews.length > 0
            ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            : 0;
        return {
          ...product,
          averageRating: Math.round(averageRating * 10) / 10,
          reviewCount: reviews.length,
        };
      }),
    );
  }

  async findAll(filters: ProductFilterDto) {
    const query = this.buildQuery(filters, true);
    const { page, limit, skip, sortOptions } = this.buildPagination(filters);

    const count = await this.productModel.countDocuments(query);
    const products = await this.productModel
      .find(query)
      .populate({
        path: 'category',
        match: { _id: { $exists: true } } // Chỉ populate nếu category tồn tại
      })
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean();

    const productsWithRating = await this.enrichWithRatings(products);

    return {
      data: productsWithRating,
      total: count,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    };
  }

  async findAllAdmin(filters: ProductAdminFilterDto) {
    const query = this.buildQuery(filters);
    if (filters.isActive !== undefined) {
      query.is_active = filters.isActive;
    }

    const { page, limit, skip, sortOptions } = this.buildPagination(filters);

    const count = await this.productModel.countDocuments(query);
    const products = await this.productModel
      .find(query)
      .populate('category')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit)
      .lean();

    const productsWithRating = await this.enrichWithRatings(products);

    return {
      data: productsWithRating,
      total: count,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    };
  }

  async findOne(id: string) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new BadRequestException('ID sản phẩm không hợp lệ');
    }
    const product: any = await this.productModel
      .findOne({ _id: id, is_active: true })
      .populate('category')
      .lean();

    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');

    const reviews = await this.reviewModel
      .find({ product: product._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    // Get related products in same category
    const relatedProducts = await this.productModel
      .find({
        category: product.category?._id || product.category,
        _id: { $ne: product._id },
        is_active: true,
      })
      .limit(4)
      .lean();

    return {
      ...product,
      averageRating: Math.round(averageRating * 10) / 10,
      reviewCount: reviews.length,
      reviews,
      relatedProducts,
    };
  }

  async searchProducts(query: string, limit: number = 10) {
    if (!query || query.trim().length === 0) return [];

    const products = await this.productModel
      .find({
        is_active: true,
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { brand: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } },
        ],
      })
      .select('name brand price image_url')
      .limit(limit)
      .lean();

    return products;
  }

  async getTrending(limit: number = 10) {
    // Aggregate best-selling from recent orders
    const trending = await this.orderItemModel.aggregate([
      {
        $group: {
          _id: '$product',
          totalSold: { $sum: '$quantity' },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: limit },
    ]);

    const productIds = trending.map((t) => t._id);
    const products = await this.productModel
      .find({ _id: { $in: productIds }, is_active: true })
      .populate('category')
      .lean();

    return products;
  }

  async create(createProductDto: CreateProductDto) {
    try {
      console.log('Creating product with data:', createProductDto);
      const createdProduct = new this.productModel(createProductDto);
      console.log('Product instance created, validating...');

      // Validate before save
      const validationError = createdProduct.validateSync();
      if (validationError) {
        console.error('Validation error:', validationError);
        throw validationError;
      }

      console.log('Validation passed, saving...');
      const savedProduct = await createdProduct.save();
      console.log('Product created successfully:', savedProduct._id);
      return savedProduct;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const product = await this.productModel
      .findByIdAndUpdate(id, updateProductDto, { returnDocument: 'after' })
      .exec();
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');
    return product;
  }

  async updateStatus(id: string, isActive: boolean) {
    const product = await this.productModel
      .findByIdAndUpdate(id, { is_active: isActive }, { returnDocument: 'after' })
      .exec();
    if (!product) throw new NotFoundException('Sản phẩm không tồn tại');
    return product;
  }

  async remove(id: string) {
    return this.productModel
      .findByIdAndUpdate(id, { is_active: false }, { returnDocument: 'after' })
      .exec();
  }
}
