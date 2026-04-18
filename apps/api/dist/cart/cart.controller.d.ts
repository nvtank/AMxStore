import { CartService } from './cart.service';
export declare class CartController {
    private readonly cartService;
    constructor(cartService: CartService);
    getCart(req: any): Promise<import("mongoose").Document<unknown, {}, import("../schemas/cart.schema").CartDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/cart.schema").Cart & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    addItem(req: any, body: {
        productId: string;
        quantity: number;
    }): Promise<import("mongoose").Document<unknown, {}, import("../schemas/cart.schema").CartDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/cart.schema").Cart & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    removeItem(req: any, productId: string): Promise<import("mongoose").Document<unknown, {}, import("../schemas/cart.schema").CartDocument, {}, import("mongoose").DefaultSchemaOptions> & import("../schemas/cart.schema").Cart & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
}
