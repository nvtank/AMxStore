import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';
import ProductCard from '../components/ProductCard';
import FilterSidebar from '../components/FilterSidebar';
import SearchBar from '../components/SearchBar';
import SkeletonCard from '../components/SkeletonCard';
import { toast } from '../store/useToastStore';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set());
  const { user } = useAuthStore();

  const filters = {
    page: Number(searchParams.get('page')) || 1,
    limit: 20,
    category: searchParams.get('category') || undefined,
    brand: searchParams.getAll('brand'),
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    search: searchParams.get('search') || undefined,
    sortBy: searchParams.get('sortBy') || undefined,
    sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || undefined,
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { ...filters };
      if (params.brand?.length === 0) delete params.brand;
      const res = await api.get('/products', { params });
      setProducts(res.data.data || res.data);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  const fetchWishlist = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get('/wishlist');
      const ids = new Set<string>((res.data?.products || []).map((p: any) => p._id));
      setWishlistedIds(ids);
    } catch { /* silent fail */ }
  }, [user]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const handleAddToWishlist = async (productId: string) => {
    if (!user) { toast.info('Vui lòng đăng nhập để yêu thích sản phẩm'); return; }
    try {
      await api.post(`/wishlist/toggle/${productId}`);
      setWishlistedIds(prev => {
        const next = new Set(prev);
        if (next.has(productId)) { next.delete(productId); toast.info('Đã xóa khỏi yêu thích'); }
        else { next.add(productId); toast.success('Đã thêm vào yêu thích ❤️'); }
        return next;
      });
    } catch { toast.error('Không thể cập nhật yêu thích'); }
  };


  const handleFilterChange = (newFilters: any) => {
    const params = new URLSearchParams();
    if (newFilters.page && newFilters.page > 1) params.set('page', String(newFilters.page));
    if (newFilters.category) params.set('category', newFilters.category);
    if (newFilters.brand?.length > 0) newFilters.brand.forEach((b: string) => params.append('brand', b));
    if (newFilters.minPrice) params.set('minPrice', String(newFilters.minPrice));
    if (newFilters.maxPrice) params.set('maxPrice', String(newFilters.maxPrice));
    if (newFilters.search) params.set('search', newFilters.search);
    if (newFilters.sortBy) params.set('sortBy', newFilters.sortBy);
    if (newFilters.sortOrder) params.set('sortOrder', newFilters.sortOrder);
    setSearchParams(params);
  };

  const handleSearch = (query: string) => {
    handleFilterChange({ ...filters, search: query, page: 1 });
  };

  const handlePageChange = (page: number) => {
    handleFilterChange({ ...filters, page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Khám Phá Vợt Cầu Lông</h1>
          <p className="text-gray-500 mt-1">{total} sản phẩm được tìm thấy</p>
        </div>
        <SearchBar onSearch={handleSearch} />
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-6">
        <FilterSidebar filters={filters} onFilterChange={handleFilterChange} />

        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg">Không tìm thấy sản phẩm nào phù hợp</p>
              <button
                onClick={() => handleFilterChange({ page: 1, limit: 20 })}
                className="mt-4 text-blue-600 hover:underline text-sm"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onAddToWishlist={handleAddToWishlist}
                    isWishlisted={wishlistedIds.has(product._id)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => handlePageChange(filters.page - 1)}
                    disabled={filters.page <= 1}
                    className="p-2 rounded-lg border hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-10 h-10 rounded-lg text-sm font-medium transition ${
                          filters.page === page
                            ? 'bg-blue-600 text-white'
                            : 'border hover:bg-gray-50 text-gray-600'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => handlePageChange(filters.page + 1)}
                    disabled={filters.page >= totalPages}
                    className="p-2 rounded-lg border hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
