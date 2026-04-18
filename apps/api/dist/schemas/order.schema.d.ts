import mongoose, { Document } from 'mongoose';
export type OrderDocument = Order & Document;
export declare class Order {
    user: mongoose.Types.ObjectId;
    total_amount: number;
    status: string;
}
export declare const OrderSchema: mongoose.Schema<Order, mongoose.Model<Order, any, any, any, any, any, Order>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Order, mongoose.Document<unknown, {}, Order, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Order & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    user?: mongoose.SchemaDefinitionProperty<mongoose.Types.ObjectId, Order, mongoose.Document<unknown, {}, Order, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Order & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    total_amount?: mongoose.SchemaDefinitionProperty<number, Order, mongoose.Document<unknown, {}, Order, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Order & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: mongoose.SchemaDefinitionProperty<string, Order, mongoose.Document<unknown, {}, Order, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Order & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Order>;
