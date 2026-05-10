import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Voucher,
  VoucherDocument,
  VoucherType,
} from '../schemas/voucher.schema';

@Injectable()
export class VoucherService {
  constructor(
    @InjectModel(Voucher.name) private voucherModel: Model<VoucherDocument>,
  ) {}

  async validateAndApply(code: string, userId: string, orderAmount: number) {
    const voucher = await this.voucherModel.findOne({
      code: code.toUpperCase(),
      isActive: true,
    });
    if (!voucher) throw new BadRequestException('Mã giảm giá không hợp lệ');
    if (voucher.expiry_date && new Date() > voucher.expiry_date)
      throw new BadRequestException('Mã giảm giá đã hết hạn');
    if (voucher.usage_limit !== -1 && voucher.used_count >= voucher.usage_limit)
      throw new BadRequestException('Mã giảm giá đã hết lượt sử dụng');
    if (orderAmount < voucher.min_order_amount)
      throw new BadRequestException(
        `Đơn hàng tối thiểu ${voucher.min_order_amount.toLocaleString()}đ`,
      );

    const userUsageCount = voucher.used_by.filter(
      (id) => id.toString() === userId,
    ).length;
    if (userUsageCount >= voucher.per_user_limit)
      throw new BadRequestException('Bạn đã sử dụng mã này rồi');

    let discount = 0;
    if (voucher.type === VoucherType.PERCENT) {
      discount = Math.round((orderAmount * voucher.value) / 100);
      if (voucher.max_discount && discount > voucher.max_discount)
        discount = voucher.max_discount;
    } else {
      discount = voucher.value;
    }

    return { discount, voucher };
  }

  async markUsed(code: string, userId: string) {
    await this.voucherModel.findOneAndUpdate(
      { code: code.toUpperCase() },
      { $inc: { used_count: 1 }, $push: { used_by: userId } },
    );
  }

  async findAll() {
    return this.voucherModel.find().sort({ createdAt: -1 }).lean();
  }

  async findActive() {
    return this.voucherModel
      .find({
        isActive: true,
        $or: [{ expiry_date: { $exists: false } }, { expiry_date: { $gt: new Date() } }],
      })
      .sort({ createdAt: -1 })
      .lean();
  }
  async create(data: any) {
    data.code = data.code.toUpperCase();
    return new this.voucherModel(data).save();
  }
  async update(id: string, data: any) {
    return this.voucherModel.findByIdAndUpdate(id, data, { returnDocument: 'after' });
  }
  async remove(id: string) {
    return this.voucherModel.findByIdAndDelete(id);
  }
}
