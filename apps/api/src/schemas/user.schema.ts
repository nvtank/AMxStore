import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum Role {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
}

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email!: string;

  @Prop({ required: true })
  password!: string;

  @Prop()
  name?: string;

  @Prop()
  phone?: string;

  @Prop()
  address?: string;

  @Prop()
  shipping_address?: string;

  @Prop({ type: String, enum: Role, default: Role.CUSTOMER })
  role!: Role;
}

export const UserSchema = SchemaFactory.createForClass(User);
