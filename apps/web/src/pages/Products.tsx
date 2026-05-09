import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';
import ProductCard from '../components/ProductCard';
import FilterSidebar from '../components/FilterSidebar';
import SearchBar from '../components/SearchBar';
import SkeletonCard from '../components/SkeletonCard';
import { toast } from '../store/useToastStore';
import { staggerContainer, staggerItem } from '../lib/animations';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [wishlistedIds, setWishlistedIds] = useState<Set<string>>(new Set());
  const [showMobileFilter, setShowMobileFilter] = useState(false);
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

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => { fetchWishlist(); }, [fetchWishlist]);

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

  const handleSearch = (query: string) => handleFilterChange({ ...filters, search: query, page: 1 });

  const handlePageChange = (page: number) => {
    handleFilterChange({ ...filters, page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Khám Phá <span className="gradient-text">Vợt Cầu Lông</span>
          </h1>
          <p className="text-slate-500 mt-2">{total} sản phẩm được tìm thấy</p>
        </div>
        <div className="flex items-center gap-3">
          <SearchBar onSearch={handleSearch} />
          <button
            onClick={() => setShowMobileFilter(!showMobileFilter)}
            className="lg:hidden p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition"
          >
            <SlidersHorizontal className="w-5 h-5 text-slate-500" />
          </button>
        </div>
      </motion.div>

      {/* Main */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className={`${showMobileFilter ? 'block' : 'hidden'} lg:block`}>
          <FilterSidebar filters={filters} onFilterChange={handleFilterChange} />
        </div>

        <div className="flex-1">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24 bg-white rounded-2xl border border-slate-100"
            >
              <div className="text-5xl mb-4">🏸</div>
              <p className="text-slate-400 text-lg font-medium">Không tìm thấy sản phẩm nào</p>
              <button
                onClick={() => handleFilterChange({ page: 1, limit: 20 })}
                className="mt-4 text-brand-600 hover:text-brand-700 text-sm font-medium hover:underline transition"
              >
                Xóa bộ lọc
              </button>
            </motion.div>
          ) : (
            <>
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5"
              >
                {products.map(product => (
                  <motion.div key={product._id} variants={staggerItem}>
                    <ProductCard
                      product={product}
                      onAddToWishlist={handleAddToWishlist}
                      isWishlisted={wishlistedIds.has(product._id)}
                    />
                  </motion.div>
                ))}
              </motion.div>

              {/* Pagination */}
              {totalPages > 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="flex items-center justify-center gap-2 mt-10"
                >
                  <button
                    onClick={() => handlePageChange(filters.page - 1)}
                    disabled={filters.page <= 1}
                    className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition bg-white"
                  >
                    <ChevronLeft className="w-5 h-5 text-slate-500" />
                  </button>
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`w-11 h-11 rounded-xl text-sm font-semibold transition ${
                          filters.page === page
                            ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-md shadow-brand-200'
                            : 'border border-slate-200 hover:bg-slate-50 text-slate-600 bg-white'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(filters.page + 1)}
                    disabled={filters.page >= totalPages}
                    className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition bg-white"
                  >
                    <ChevronRight className="w-5 h-5 text-slate-500" />
                  </button>
                </motion.div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
