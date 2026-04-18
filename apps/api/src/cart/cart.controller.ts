import { Controller, Get, Post, Body, Delete, UseGuards, Request, Param } from '@nestjs/common';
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
  addItem(@Request() req: any, @Body() body: { productId: string, quantity: number }) {
    return this.cartService.addItem(req.user._id, body.productId, body.quantity || 1);
  }

  @Delete('remove/:productId')
  removeItem(@Request() req: any, @Param('productId') productId: string) {
    return this.cartService.removeItem(req.user._id, productId);
  }
}
