import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ProductsService } from './products.service';
import { ProductFilterDto } from './dto/product-filter.dto';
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
  async create(@Body() createProductDto: any, @UploadedFiles() files?: Express.Multer.File[]) {
    if (files && files.length > 0) {
      const urls = await this.cloudinaryService.uploadMultipleImages(files, 'amxstore/products');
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
    @Body() updateProductDto: any,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    if (files && files.length > 0) {
      const urls = await this.cloudinaryService.uploadMultipleImages(files, 'amxstore/products');
      updateProductDto.images = urls;
      updateProductDto.image_url = urls[0];
    }
    return this.productsService.update(id, updateProductDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}
