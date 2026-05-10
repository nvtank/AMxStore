import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ProductsService } from './products.service';
import { ProductFilterDto } from './dto/product-filter.dto';
import { ProductAdminFilterDto } from './dto/product-admin-filter.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductStatusDto } from './dto/product-status.dto';
import { JwtAuthGuard } from '../auth/auth.controller';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';
import { CloudinaryService } from '../storage/cloudinary.service';

import { AiService } from '../service/ai.service';
import { AuthService } from '../auth/auth.service';

import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Product, ProductDocument } from '../schemas/product.schema';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly aiService: AiService,
    private readonly authService: AuthService,
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  @Post('compare-ai')
  async compareAi(@Body() body: { p1Id: string; p2Id: string }) {
    const p1 = await this.productsService.findOne(body.p1Id);
    const p2 = await this.productsService.findOne(body.p2Id);
    return this.aiService.compareProducts(p1, p2);
  }

  @UseGuards(JwtAuthGuard)
  @Get('recommendations-ai')
  async recommendationsAi(@Request() req: any) {
    console.log('--- START AI RECOMMENDATION ---');
    try {
      if (!req.user) {
        console.log('AI Error: User not found in request');
        return { reason: "Vui lòng đăng nhập để nhận gợi ý", products: [] };
      }

      console.log('AI: Fetching products...');
      const products = await this.productModel.find({ is_active: true }).limit(10).lean();
      console.log(`AI: Found ${products.length} products`);
      
      const user = req.user;
      console.log(`AI: Requesting Gemini for user ${user.name || user.email}`);

      const aiRes = await this.aiService.getRecommendations(user, products);
      
      if (!aiRes) {
        console.log('AI: Gemini returned null, using fallback');
        return { 
          reason: "Hiện tại shop đang có nhiều mẫu vợt mới, hãy xem qua nhé!", 
          products: products.slice(0, 3) 
        };
      }

      console.log('AI: Gemini success, parsing IDs...');
      const recommendedProducts = await Promise.all(
        (aiRes.recommended_product_ids || []).map(async (id: string) => {
          try {
            return await this.productModel.findById(id).lean();
          } catch {
            return null;
          }
        })
      );

      const filtered = recommendedProducts.filter(p => p !== null);
      console.log(`AI: Sending ${filtered.length} recommendations`);

      return {
        reason: aiRes.reason,
        products: filtered.length > 0 ? filtered : products.slice(0, 3)
      };
    } catch (error) {
      console.error('--- AI RECOMMENDATION CRITICAL ERROR ---');
      console.error(error);
      return { 
        reason: "Gợi ý sản phẩm nổi bật", 
        products: [] 
      };
    }
  }

  @Post('ai-consultant')
  async aiConsultant(@Body() body: any) {
    try {
      const products = await this.productModel.find({ is_active: true }).limit(20).lean();
      
      const userProfile = {
        name: "Người dùng",
        skill_level: body.skillLevel || 'Người mới chơi',
        play_style: body.playStyle || 'Cân bằng',
        wrist_strength: body.wristStrength || 'Trung bình',
        budget: body.budget || 'Mọi mức giá'
      };

      const aiRes = await this.aiService.getRecommendations(userProfile, products);
      if (!aiRes) return { reason: "AI bận, hãy thử lại sau", products: [] };

      const recommendedProducts = await Promise.all(
        (aiRes.recommended_product_ids || []).map(async (id: string) => {
          try {
            return await this.productModel.findById(id).lean();
          } catch {
            return null;
          }
        })
      );

      return {
        reason: aiRes.reason,
        products: recommendedProducts.filter(p => p !== null)
      };
    } catch (error) {
      console.error('AI Consultant Error:', error);
      return { reason: "Lỗi hệ thống", products: [] };
    }
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin')
  findAllAdmin(@Query() filters: ProductAdminFilterDto) {
    return this.productsService.findAllAdmin(filters);
  }

  @Get('trending')
  getTrending(@Query('limit') limit: number) {
    return this.productsService.getTrending(limit);
  }

  @Get('search')
  search(@Query('q') query: string, @Query('limit') limit: number) {
    return this.productsService.searchProducts(query, limit);
  }

  @Get()
  findAll(@Query() filters: ProductFilterDto) {
    return this.productsService.findAll(filters);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  // @UseGuards(JwtAuthGuard, RolesGuard)
  // @Roles('ADMIN')
  @Post()
  @UseInterceptors(FilesInterceptor('images', 5))
  async create(
    @Body() createProductDto: CreateProductDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    if (files && files.length > 0) {
      const urls = await this.cloudinaryService.uploadMultipleImages(
        files,
        'amxstore/products',
      );
      createProductDto.images = urls;
      createProductDto.image_url = urls[0];
    }
    return this.productsService.create(createProductDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Put(':id')
  @UseInterceptors(FilesInterceptor('images', 5))
  async update(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    if (files && files.length > 0) {
      const urls = await this.cloudinaryService.uploadMultipleImages(
        files,
        'amxstore/products',
      );
      updateProductDto.images = urls;
      updateProductDto.image_url = urls[0];
    }
    return this.productsService.update(id, updateProductDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() body: ProductStatusDto) {
    return this.productsService.updateStatus(id, body.is_active);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
