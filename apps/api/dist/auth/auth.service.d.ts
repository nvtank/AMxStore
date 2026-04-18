import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import { UserDocument } from '../schemas/user.schema';
import { CartDocument } from '../schemas/cart.schema';
export declare class AuthService {
    private jwtService;
    private userModel;
    private cartModel;
    constructor(jwtService: JwtService, userModel: Model<UserDocument>, cartModel: Model<CartDocument>);
    validateUser(email: string, pass: string): Promise<any>;
    login(user: any): Promise<{
        access_token: string;
        user: {
            id: any;
            email: any;
            name: any;
            role: any;
        };
    }>;
    register(data: any): Promise<{
        email: string;
        name?: string;
        phone?: string;
        address?: string;
        shipping_address?: string;
        role: import("../schemas/user.schema").Role;
        _id: import("mongoose").Types.ObjectId;
        $locals: Record<string, unknown>;
        $op: "save" | "validate" | "remove" | null;
        $where: Record<string, unknown>;
        baseModelName?: string;
        collection: import("mongoose").Collection;
        db: import("mongoose").Connection;
        errors?: import("mongoose").Error.ValidationError;
        isNew: boolean;
        schema: import("mongoose").Schema;
        __v: number;
    }>;
    getProfile(userId: string): Promise<{
        email: string;
        name?: string;
        phone?: string;
        address?: string;
        shipping_address?: string;
        role: import("../schemas/user.schema").Role;
        _id: import("mongoose").Types.ObjectId;
        $locals: Record<string, unknown>;
        $op: "save" | "validate" | "remove" | null;
        $where: Record<string, unknown>;
        baseModelName?: string;
        collection: import("mongoose").Collection;
        db: import("mongoose").Connection;
        errors?: import("mongoose").Error.ValidationError;
        isNew: boolean;
        schema: import("mongoose").Schema;
        __v: number;
    }>;
    updateProfile(userId: string, data: any): Promise<{
        email: string;
        name?: string;
        phone?: string;
        address?: string;
        shipping_address?: string;
        role: import("../schemas/user.schema").Role;
        _id: import("mongoose").Types.ObjectId;
        $locals: Record<string, unknown>;
        $op: "save" | "validate" | "remove" | null;
        $where: Record<string, unknown>;
        baseModelName?: string;
        collection: import("mongoose").Collection;
        db: import("mongoose").Connection;
        errors?: import("mongoose").Error.ValidationError;
        isNew: boolean;
        schema: import("mongoose").Schema;
        __v: number;
    }>;
}
