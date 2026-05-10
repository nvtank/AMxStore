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
import { ChangePasswordDto } from './dto/change-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { MailService } from '../service/mail.service';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Cart.name) private cartModel: Model<CartDocument>,
    private mailService: MailService,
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

  async changePassword(data: ChangePasswordDto) {
    const user = await this.userModel.findOne({ email: data.email }).exec();
    if (!user) throw new BadRequestException('Không tìm thấy người dùng với email này');

    const isOldPasswordValid = await bcrypt.compare(
      data.oldPassword,
      user.password,
    );
    if (!isOldPasswordValid) {
      throw new BadRequestException('Mật khẩu cũ không chính xác');
    }

    const hashedNewPassword = await bcrypt.hash(data.newPassword, 10);
    await this.userModel.findByIdAndUpdate(user._id, {
      password: hashedNewPassword,
    });

    return { message: 'Đổi mật khẩu thành công' };
  }

  async getProfileByEmail(email: string) {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) return null;
    const { password, refreshToken, ...result } = user.toObject();
    return result;
  }

  async requestResetCode(email: string) {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) throw new BadRequestException('Email không tồn tại');

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date();
    expires.setMinutes(expires.getMinutes() + 10);

    await this.userModel.findByIdAndUpdate(user._id, {
      resetCode: code,
      resetCodeExpires: expires,
    });

    await this.mailService.sendResetCode(email, code);
    return { message: 'Mã xác nhận đã được gửi tới email của bạn' };
  }

  async resetPasswordWithCode(data: ResetPasswordDto) {
    const user = await this.userModel.findOne({ email: data.email }).exec();
    if (!user) throw new BadRequestException('Email không tồn tại');

    if (
      !user.resetCode ||
      user.resetCode !== data.code ||
      !user.resetCodeExpires ||
      user.resetCodeExpires < new Date()
    ) {
      throw new BadRequestException('Mã xác nhận không chính xác hoặc đã hết hạn');
    }

    const hashedPassword = await bcrypt.hash(data.newPassword, 10);
    await this.userModel.findByIdAndUpdate(user._id, {
      password: hashedPassword,
      resetCode: null,
      resetCodeExpires: null,
    });

    return { message: 'Đặt lại mật khẩu thành công' };
  }
}
