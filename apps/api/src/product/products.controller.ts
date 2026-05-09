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

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  @Get()
  findAll(@Query() filters: ProductFilterDto) {
    return this.productsService.findAll(filters);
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
