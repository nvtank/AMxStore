import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../schemas/user.schema';
import { Cart, CartDocument } from '../schemas/cart.schema';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
  ) {}

  async validateUser(email: string, pass: string): Promise<any> {
    const user = await this.userModel.findOne({ email }).exec();
    if (user && (await bcrypt.compare(pass, user.password))) {
      const { password, ...result } = user.toObject();
      return result;
    }
    throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
  }

  private generateTokens(user: any) {
    const payload = { email: user.email, sub: user._id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload, { expiresIn: '15m' }),
      refresh_token: this.jwtService.sign(payload, {
        expiresIn: '7d',
        secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret',
      }),
    };
  }

  async login(user: any) {
    const tokens = this.generateTokens(user);
    // Save refresh token hash to user document
    const hashedRefreshToken = await bcrypt.hash(tokens.refresh_token, 10);
    await this.userModel.findByIdAndUpdate(user._id, {
      refreshToken: hashedRefreshToken,
    });

    return {
      ...tokens,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'refresh-secret',
      });

      const user = await this.userModel.findById(payload.sub).exec();
      if (!user || !user.refreshToken) {
        throw new UnauthorizedException('Refresh token không hợp lệ');
      }

      const isRefreshTokenValid = await bcrypt.compare(
        refreshToken,
        user.refreshToken,
      );
      if (!isRefreshTokenValid) {
        throw new UnauthorizedException('Refresh token không hợp lệ');
      }

      const tokens = this.generateTokens(user);
      const hashedRefreshToken = await bcrypt.hash(tokens.refresh_token, 10);
      await this.userModel.findByIdAndUpdate(user._id, {
        refreshToken: hashedRefreshToken,
      });

      return tokens;
    } catch {
      throw new UnauthorizedException(
        'Refresh token hết hạn hoặc không hợp lệ',
      );
    }
  }

  async register(data: RegisterDto) {
    const existingUser = await this.userModel
      .findOne({ email: data.email })
      .exec();
    if (existingUser) {
      throw new BadRequestException('Email đã được sử dụng');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const createdUser = new this.userModel({
      email: data.email,
      password: hashedPassword,
      name: data.name,
      phone: data.phone,
      address: data.address,
      role: 'CUSTOMER',
    });

    const savedUser = await createdUser.save();

    // Auto-create cart for new user
    const createdCart = new this.cartModel({
      user: savedUser._id,
    });
    await createdCart.save();

    // Return tokens just like login so mobile/web clients can auto-login
    const userObj = savedUser.toObject();
    const { password, ...userWithoutPassword } = userObj;
    const tokens = this.generateTokens(userWithoutPassword);
    const hashedRefreshToken = await bcrypt.hash(tokens.refresh_token, 10);
    await this.userModel.findByIdAndUpdate(savedUser._id, {
      refreshToken: hashedRefreshToken,
    });

    return {
      ...tokens,
      user: {
        id: savedUser._id,
        email: savedUser.email,
        name: savedUser.name,
        role: savedUser.role,
      },
    };
  }

  async logout(userId: string) {
    await this.userModel.findByIdAndUpdate(userId, { refreshToken: null });
    return { message: 'Đăng xuất thành công' };
  }

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId).exec();
    if (!user) throw new BadRequestException('User not found');
    const { password, refreshToken, ...result } = user.toObject();
    return result;
  }

  async updateProfile(userId: string, data: any) {
    const updatedUser = await this.userModel
      .findByIdAndUpdate(userId, data, { returnDocument: 'after' })
      .exec();
    if (!updatedUser) throw new BadRequestException('User not found');
    const { password, refreshToken, ...result } = updatedUser.toObject();
    return result;
  }

  async getAllUsers() {
    const users = await this.userModel
      .find()
      .select('-password -refreshToken')
      .sort({ createdAt: -1 })
      .exec();
    return users;
  }

  async updateUserRole(userId: string, role: string) {
    const updatedUser = await this.userModel
      .findByIdAndUpdate(userId, { role }, { returnDocument: 'after' })
      .select('-password -refreshToken')
      .exec();
    if (!updatedUser) throw new BadRequestException('User not found');
    return updatedUser;
  }
}
