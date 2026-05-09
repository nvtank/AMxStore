import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  HttpCode,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { JwtAuthGuard } from '../auth/auth.controller';

@UseGuards(JwtAuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@Request() req: any) {
    return this.cartService.getCart(req.user._id);
  }

  @Post('add')
  addItem(
    @Request() req: any,
    @Body() body: { productId: string; quantity?: number },
  ) {
    return this.cartService.addItem(
      req.user._id,
      body.productId,
      body.quantity || 1,
    );
  }

  @Put('update/:productId')
  updateQuantity(
    @Request() req: any,
    @Param('productId') productId: string,
    @Body('quantity') quantity: number,
  ) {
    return this.cartService.updateItemQuantity(
      req.user._id,
      productId,
      quantity,
    );
  }

  @Delete('remove/:productId')
  removeItem(@Request() req: any, @Param('productId') productId: string) {
    return this.cartService.removeItem(req.user._id, productId);
  }

  // Mobile-compatible: POST /cart/update
  @Post('update')
  @HttpCode(200)
  updateQuantityPost(
    @Request() req: any,
    @Body() body: { productId: string; quantity: number },
  ) {
    return this.cartService.updateItemQuantity(
      req.user._id,
      body.productId,
      body.quantity,
    );
  }

  // Mobile-compatible: POST /cart/remove
  @Post('remove')
  @HttpCode(200)
  removeItemPost(@Request() req: any, @Body('productId') productId: string) {
    return this.cartService.removeItem(req.user._id, productId);
  }

  @Post('merge')
  mergeCart(
    @Request() req: any,
    @Body('items') items: { productId: string; quantity: number }[],
  ) {
    return this.cartService.mergeCart(req.user._id, items);
  }

  @Delete('clear')
  clearCart(@Request() req: any) {
    return this.cartService.clearCart(req.user._id);
  }
}
