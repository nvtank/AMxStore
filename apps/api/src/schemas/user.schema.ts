import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum Role {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
}

@Schema({ 
  timestamps: true,
  toJSON: {
    transform: (doc, ret: any) => {
      delete ret.password;
      delete ret.refreshToken;
      delete ret.resetCode;
      return ret;
    }
  }
})
export class User {
  @Prop({ 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true,
    index: true 
  })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop({ trim: true })
  name?: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ trim: true })
  address?: string;

  @Prop({ trim: true })
  shipping_address?: string;

  @Prop({ type: String, enum: Role, default: Role.CUSTOMER })
  role!: Role;

  @Prop()
  refreshToken?: string;

  @Prop({ default: true })
  isActive!: boolean;

  @Prop()
  resetCode?: string;

  @Prop()
  resetCodeExpires?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Ensure unique index is created correctly
UserSchema.index({ email: 1 }, { unique: true });
