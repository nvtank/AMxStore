import mongoose, { Document } from 'mongoose';
export type CartDocument = Cart & Document;
export declare class Cart {
    user: mongoose.Types.ObjectId;
    items: {
        product: mongoose.Types.ObjectId;
        quantity: number;
    }[];
}
export declare const CartSchema: mongoose.Schema<Cart, mongoose.Model<Cart, any, any, any, any, any, Cart>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Cart, mongoose.Document<unknown, {}, Cart, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Cart & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    user?: mongoose.SchemaDefinitionProperty<mongoose.Types.ObjectId, Cart, mongoose.Document<unknown, {}, Cart, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Cart & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    items?: mongoose.SchemaDefinitionProperty<{
        product: mongoose.Types.ObjectId;
        quantity: number;
    }[], Cart, mongoose.Document<unknown, {}, Cart, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Cart & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Cart>;
