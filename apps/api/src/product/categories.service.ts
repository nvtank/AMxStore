import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from '../schemas/category.schema';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async findAll() {
    const categories = await this.categoryModel
      .find({ isActive: true })
      .sort({ order: 1 })
      .lean();

    if (categories.length > 0) return categories;

    const defaultCategories = [
      { name: 'Vợt cầu lông', slug: 'vot-cau-long', order: 1 },
      { name: 'Giày cầu lông', slug: 'giay-cau-long', order: 2 },
      { name: 'Áo cầu lông', slug: 'ao-cau-long', order: 3 },
      { name: 'Quần cầu lông', slug: 'quan-cau-long', order: 4 },
      { name: 'Túi vợt', slug: 'tui-vot', order: 5 },
      { name: 'Balo cầu lông', slug: 'balo-cau-long', order: 6 },
      { name: 'Quấn cán', slug: 'quan-can', order: 7 },
      { name: 'Cước vợt', slug: 'cuoc-vot', order: 8 },
      { name: 'Phụ kiện cầu lông', slug: 'phu-kien-cau-long', order: 9 },
    ];

    await this.categoryModel.insertMany(defaultCategories);

    return this.categoryModel
      .find({ isActive: true })
      .sort({ order: 1 })
      .lean();
  }

  async getCategoryTree() {
    const categories = await this.categoryModel
      .find({ isActive: true })
      .sort({ order: 1 })
      .lean();

    const buildTree = (parentId: any = null): any[] => {
      return categories
        .filter((cat) => {
          if (parentId === null) return !cat.parent;
          return cat.parent?.toString() === parentId.toString();
        })
        .map((cat) => ({
          ...cat,
          children: buildTree(cat._id),
        }));
    };

    return buildTree();
  }

  async findBySlug(slug: string) {
    const category = await this.categoryModel
      .findOne({ slug, isActive: true })
      .lean();
    if (!category) throw new NotFoundException('Danh mục không tồn tại');
    return category;
  }

  async create(data: any) {
    const category = new this.categoryModel(data);
    return category.save();
  }

  async update(id: string, data: any) {
    const updated = await this.categoryModel.findByIdAndUpdate(id, data, {
      returnDocument: 'after',
    });
    if (!updated) throw new NotFoundException('Danh mục không tồn tại');
    return updated;
  }

  async remove(id: string) {
    return this.categoryModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { returnDocument: 'after' },
    );
  }
}
