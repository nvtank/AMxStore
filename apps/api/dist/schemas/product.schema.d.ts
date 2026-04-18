import mongoose, { Document } from 'mongoose';
export type ProductDocument = Product & Document;
export declare class Product {
    name: string;
    description?: string;
    price: number;
    skill_level?: string;
    brand?: string;
    image_url?: string;
    weight?: string;
    grip_size?: string;
    balance_point?: string;
    shaft_flexibility?: string;
    max_tension?: number;
    is_active: boolean;
    category: mongoose.Types.ObjectId;
}
export declare const ProductSchema: mongoose.Schema<Product, mongoose.Model<Product, any, any, any, any, any, Product>, {}, {}, {}, {}, mongoose.DefaultSchemaOptions, Product, mongoose.Document<unknown, {}, Product, {
    id: string;
}, mongoose.DefaultSchemaOptions> & Omit<Product & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    name?: mongoose.SchemaDefinitionProperty<string, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    description?: mongoose.SchemaDefinitionProperty<string | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    price?: mongoose.SchemaDefinitionProperty<number, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    skill_level?: mongoose.SchemaDefinitionProperty<string | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    brand?: mongoose.SchemaDefinitionProperty<string | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    image_url?: mongoose.SchemaDefinitionProperty<string | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    weight?: mongoose.SchemaDefinitionProperty<string | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    grip_size?: mongoose.SchemaDefinitionProperty<string | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    balance_point?: mongoose.SchemaDefinitionProperty<string | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    shaft_flexibility?: mongoose.SchemaDefinitionProperty<string | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    max_tension?: mongoose.SchemaDefinitionProperty<number | undefined, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    is_active?: mongoose.SchemaDefinitionProperty<boolean, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    category?: mongoose.SchemaDefinitionProperty<mongoose.Types.ObjectId, Product, mongoose.Document<unknown, {}, Product, {
        id: string;
    }, mongoose.DefaultSchemaOptions> & Omit<Product & {
        _id: mongoose.Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, Product>;
