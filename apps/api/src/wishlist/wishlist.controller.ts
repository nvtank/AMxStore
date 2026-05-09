import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { JwtAuthGuard } from '../auth/auth.controller';

@UseGuards(JwtAuthGuard)
@Controller('wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  getWishlist(@Request() req: any) {
    return this.wishlistService.getWishlist(req.user._id);
  }

  @Post('toggle/:productId')
  toggle(@Request() req: any, @Param('productId') productId: string) {
    return this.wishlistService.toggleProduct(req.user._id, productId);
  }
}
