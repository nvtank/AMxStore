import mongoose, { Document } from 'mongoose';
export type ReviewDocument = Review & Document;
export declare class Review {
    rating: number;
    comment?: string;
    user: mongoose.Types.ObjectId;
    product: mongoose.Types.ObjectId;
}
export declare const ReviewSchema: mongoose.Schema<Review, mongoose.Model<Review, any, any, any, any, any, Review>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Review, mongoose.Document<unknown, {}, Review, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Review & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    rating?: mongoose.SchemaDefinitionProperty<number, Review, mongoose.Document<unknown, {}, Review, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Review & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    comment?: mongoose.SchemaDefinitionProperty<string | undefined, Review, mongoose.Document<unknown, {}, Review, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Review & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    user?: mongoose.SchemaDefinitionProperty<mongoose.Types.ObjectId, Review, mongoose.Document<unknown, {}, Review, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Review & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    product?: mongoose.SchemaDefinitionProperty<mongoose.Types.ObjectId, Review, mongoose.Document<unknown, {}, Review, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Review & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Review>;
