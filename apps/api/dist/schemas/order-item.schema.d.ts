import mongoose, { Document } from 'mongoose';
export type OrderItemDocument = OrderItem & Document;
export declare class OrderItem {
    order: mongoose.Types.ObjectId;
    product: mongoose.Types.ObjectId;
    quantity: number;
    price: number;
}
export declare const OrderItemSchema: mongoose.Schema<OrderItem, mongoose.Model<OrderItem, any, any, any, any, any, OrderItem>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    order?: mongoose.SchemaDefinitionProperty<mongoose.Types.ObjectId, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    product?: mongoose.SchemaDefinitionProperty<mongoose.Types.ObjectId, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    quantity?: mongoose.SchemaDefinitionProperty<number, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    price?: mongoose.SchemaDefinitionProperty<number, OrderItem, mongoose.Document<unknown, {}, OrderItem, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<OrderItem & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, OrderItem>;
