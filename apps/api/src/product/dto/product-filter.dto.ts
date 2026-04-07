export class ProductFilterDto {
  category?: string;
  brand?: string | string[];
  minPrice?: number;
  maxPrice?: number;
  skillLevel?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  isHot?: boolean;
  isNew?: boolean;
}
