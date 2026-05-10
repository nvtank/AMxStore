import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { CategoriesService } from './categories.service';
import { CategoriesController } from './categories.controller';
import { Product, ProductSchema } from '../schemas/product.schema';
import { Category, CategorySchema } from '../schemas/category.schema';
import { Review, ReviewSchema } from '../schemas/review.schema';
import { OrderItem, OrderItemSchema } from '../schemas/order-item.schema';
import { StorageModule } from '../storage/storage.module';

import { AiService } from '../service/ai.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Category.name, schema: CategorySchema },
      { name: Review.name, schema: ReviewSchema },
      { name: OrderItem.name, schema: OrderItemSchema },
    ]),
    StorageModule,
    AuthModule,
  ],
  controllers: [ProductsController, CategoriesController],
  providers: [ProductsService, CategoriesService, AiService],
  exports: [ProductsService],
})
export class ProductsModule {}
