import { ProductsService } from './products.service';
import { ProductFilterDto } from './dto/product-filter.dto';
import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class RolesGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    findAll(filterDto: ProductFilterDto): Promise<{
        data: any[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    getTrending(): Promise<(import("../schemas/product.schema").Product & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[]>;
    findOne(id: string): Promise<any>;
    create(createProductDto: any): Promise<import("mongoose").Document<unknown, {}, import("../schemas/product.schema").ProductDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/product.schema").Product & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, updateProductDto: any): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/product.schema").ProductDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/product.schema").Product & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    remove(id: string): Promise<(import("mongoose").Document<unknown, {}, import("../schemas/product.schema").ProductDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/product.schema").Product & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
