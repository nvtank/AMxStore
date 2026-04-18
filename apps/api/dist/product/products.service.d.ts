import { Model } from 'mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';
import { ReviewDocument } from '../schemas/review.schema';
import { OrderItemDocument } from '../schemas/order-item.schema';
import { ProductFilterDto } from './dto/product-filter.dto';
export declare class ProductsService {
    private productModel;
    private reviewModel;
    private orderItemModel;
    constructor(productModel: Model<ProductDocument>, reviewModel: Model<ReviewDocument>, orderItemModel: Model<OrderItemDocument>);
    findAll(filters: ProductFilterDto): Promise<{
        data: any[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    findOne(id: string): Promise<any>;
    getTrending(limit?: number): Promise<(Product & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    create(createProductDto: any): Promise<import("mongoose").Document<unknown, {}, ProductDocument, {}, import("mongoose").DefaultSchemaOptions> & Product & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, updateProductDto: any): Promise<(import("mongoose").Document<unknown, {}, ProductDocument, {}, import("mongoose").DefaultSchemaOptions> & Product & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    remove(id: string): Promise<(import("mongoose").Document<unknown, {}, ProductDocument, {}, import("mongoose").DefaultSchemaOptions> & Product & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
