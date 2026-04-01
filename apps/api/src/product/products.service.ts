import { Injectable } from '@nestjs/common';
import { supabaseAdmin } from '@amstore/database';
import { ProductFilterDto } from './dto/product-filter.dto';

@Injectable()
export class ProductsService {
  async findAll(filters: ProductFilterDto) {
    let query = supabaseAdmin
      .from('products')
      .select(`
        *,
        category:categories(*),
        reviews(rating)
      `)
      .eq('is_active', true);

    // Apply filters
    if (filters.category) {
      query = query.eq('category.name', filters.category);
    }
    if (filters.brand) {
      query = query.eq('brand', filters.brand);
    }
    if (filters.minPrice) {
      query = query.gte('price', filters.minPrice);
    }
    if (filters.maxPrice) {
      query = query.lte('price', filters.maxPrice);
    }
    if (filters.skillLevel) {
      query = query.eq('skill_level', filters.skillLevel);
    }
    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    query = query.range(from, to);

    // Sorting
    if (filters.sortBy) {
      query = query.order(filters.sortBy, { ascending: filters.sortOrder === 'asc' });
    }

    const { data: products, error, count } = await query;

    if (error) throw new Error(error.message);

    // Calculate average rating
    const productsWithRating = products.map(product => ({
      ...product,
      averageRating: product.reviews?.length > 0
        ? product.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / product.reviews.length
        : 0,
      reviewCount: product.reviews?.length || 0,
    }));

    return {
      data: productsWithRating,
      total: count,
      page,
      totalPages: Math.ceil((count || 0) / limit),
    };
  }

  async findOne(id: string) {
    const { data: product, error } = await supabaseAdmin
      .from('products')
      .select(`
        *,
        category:categories(*),
        reviews:reviews(
          *,
          user:profiles(id, name, email)
        )
      `)
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error) throw new Error('Product not found');

    const averageRating = product.reviews?.length > 0
      ? product.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / product.reviews.length
      : 0;

    return {
      ...product,
      averageRating,
      reviewCount: product.reviews?.length || 0,
    };
  }

  async getTrending(limit: number = 10) {
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const { data, error } = await supabaseAdmin
      .from('products')
      .select(`
        *,
        reviews(rating),
        order_items:order_items!inner(
          order:orders!inner(created_at)
        )
      `)
      .eq('is_active', true)
      .gte('orders.created_at', last7Days.toISOString())
      .limit(limit);

    if (error) throw new Error(error.message);

    return data;
  }
}