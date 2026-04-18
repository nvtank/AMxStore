"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const product_schema_1 = require("../schemas/product.schema");
const review_schema_1 = require("../schemas/review.schema");
const order_item_schema_1 = require("../schemas/order-item.schema");
let ProductsService = class ProductsService {
    productModel;
    reviewModel;
    orderItemModel;
    constructor(productModel, reviewModel, orderItemModel) {
        this.productModel = productModel;
        this.reviewModel = reviewModel;
        this.orderItemModel = orderItemModel;
    }
    async findAll(filters) {
        const query = { is_active: true };
        if (filters.category) {
        }
        if (filters.brand) {
            query.brand = filters.brand;
        }
        if (filters.minPrice || filters.maxPrice) {
            query.price = {};
            if (filters.minPrice)
                query.price.$gte = filters.minPrice;
            if (filters.maxPrice)
                query.price.$lte = filters.maxPrice;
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
        const sortOptions = {};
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
        const productsWithRating = await Promise.all(products.map(async (product) => {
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
        }));
        return {
            data: productsWithRating,
            total: count,
            page,
            totalPages: Math.ceil((count || 0) / limit),
        };
    }
    async findOne(id) {
        const product = await this.productModel
            .findOne({ _id: id, is_active: true })
            .populate('category')
            .lean();
        if (!product)
            throw new Error('Product not found');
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
    async getTrending(limit = 10) {
        const last7Days = new Date();
        last7Days.setDate(last7Days.getDate() - 7);
        const products = await this.productModel
            .find({ is_active: true })
            .limit(limit)
            .lean();
        return products;
    }
    async create(createProductDto) {
        const createdProduct = new this.productModel(createProductDto);
        return createdProduct.save();
    }
    async update(id, updateProductDto) {
        return this.productModel.findByIdAndUpdate(id, updateProductDto, { new: true }).exec();
    }
    async remove(id) {
        return this.productModel.findByIdAndUpdate(id, { is_active: false }, { new: true }).exec();
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(product_schema_1.Product.name)),
    __param(1, (0, mongoose_1.InjectModel)(review_schema_1.Review.name)),
    __param(2, (0, mongoose_1.InjectModel)(order_item_schema_1.OrderItem.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], ProductsService);
//# sourceMappingURL=products.service.js.map