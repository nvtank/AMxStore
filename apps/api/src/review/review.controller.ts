import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { ReviewService } from './review.service';
import { JwtAuthGuard } from '../auth/auth.controller';
import { RolesGuard, Roles } from '../auth/guards/roles.guard';

@Controller('reviews')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Get('product/:productId')
  getByProduct(
    @Param('productId') productId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
  ) {
    return this.reviewService.getByProduct(productId, page, limit, sortBy);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Request() req: any, @Body() body: any) {
    return this.reviewService.create(req.user._id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/like')
  like(@Param('id') id: string) {
    return this.reviewService.likeReview(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/dislike')
  dislike(@Param('id') id: string) {
    return this.reviewService.dislikeReview(id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string, @Request() req: any) {
    return this.reviewService.deleteReview(id, req.user._id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get()
  getAllReviews(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.reviewService.getAllReviews(page, limit);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post(':id/moderate')
  moderate(@Param('id') id: string, @Body('isApproved') isApproved: boolean) {
    return this.reviewService.moderateReview(id, isApproved);
  }
}
