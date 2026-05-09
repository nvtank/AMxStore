import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShoppingCart, Star, Heart, ChevronLeft, ChevronRight, Shield, Truck, RotateCcw, Minus, Plus, Zap } from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Thumbs, FreeMode } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import 'swiper/css/free-mode';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { toast } from '../store/useToastStore';
import type { Swiper as SwiperType } from 'swiper';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [adding, setAdding] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const { user } = useAuthStore();
  const { fetchCartCount } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/products/${id}`).then(res => {
      setProduct(res.data);
      setQuantity(1);
    });
    if (user && id) {
      api.get('/wishlist').then(res => {
        setIsWishlisted(res.data?.products?.some((p: any) => p._id === id));
      }).catch(() => {});
    }
  }, [id, user]);

  const addToCart = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      setAdding(true);
      await api.post('/cart/add', { productId: id, quantity });
      await fetchCartCount();
      toast.success('Đã thêm sản phẩm vào giỏ hàng!');
    } catch { toast.error('Có lỗi xảy ra!'); }
    finally { setAdding(false); }
  };

  const toggleWishlist = async () => {
    if (!user) { navigate('/login'); return; }
    try {
      await api.post(`/wishlist/toggle/${id}`);
      setIsWishlisted(!isWishlisted);
      toast[isWishlisted ? 'info' : 'success'](isWishlisted ? 'Đã xóa khỏi yêu thích' : 'Đã thêm vào yêu thích');
    } catch { toast.error('Có lỗi xảy ra!'); }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (!product) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-square bg-slate-100 rounded-3xl" />
          <div className="space-y-5">
            <div className="h-4 bg-slate-100 rounded-lg w-1/4" />
            <div className="h-8 bg-slate-100 rounded-lg w-3/4" />
            <div className="h-6 bg-slate-100 rounded-lg w-1/3" />
            <div className="h-4 bg-slate-100 rounded-lg w-full" />
            <div className="h-4 bg-slate-100 rounded-lg w-5/6" />
          </div>
        </div>
      </div>
    );
  }

  const images = product.images?.length > 0
    ? product.images
    : [product.image_url || 'https://placehold.co/600x600?text=Vợt+Cầu+Lông'];
  const isOutOfStock = product.stock !== undefined && product.stock <= 0;
  const discount = product.sale_price
    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-10"
    >
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-400">
        <Link to="/" className="hover:text-brand-600 transition">Trang chủ</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-brand-600 transition">Sản phẩm</Link>
        <span>/</span>
        <span className="text-slate-600 font-medium truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* ─── Gallery ─── */}
          <div className="bg-slate-50 p-6 lg:p-10 relative">
            <button
              onClick={toggleWishlist}
              className="absolute top-8 right-8 z-10 p-3 bg-white/80 backdrop-blur-sm rounded-full shadow-md hover:bg-white hover:shadow-lg transition-all"
            >
              <Heart className={`w-6 h-6 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
            </button>

            {discount > 0 && (
              <span className="absolute top-8 left-8 z-10 bg-gradient-to-r from-red-500 to-rose-500 text-white text-sm font-bold px-4 py-1.5 rounded-xl shadow-md">
                -{discount}%
              </span>
            )}

            {/* Main Swiper */}
            <Swiper
              modules={[Navigation, Thumbs, FreeMode]}
              navigation
              thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
              className="aspect-square rounded-2xl overflow-hidden mb-4 product-gallery"
            >
              {images.map((img: string, idx: number) => (
                <SwiperSlide key={idx}>
                  <div className="w-full h-full flex items-center justify-center bg-white">
                    <img
                      src={img}
                      alt={`${product.name} - ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Thumbnails */}
            {images.length > 1 && (
              <Swiper
                onSwiper={setThumbsSwiper}
                modules={[FreeMode, Thumbs]}
                slidesPerView={Math.min(images.length, 5)}
                freeMode
                watchSlidesProgress
                spaceBetween={10}
                className="thumbs-swiper"
              >
                {images.map((img: string, idx: number) => (
                  <SwiperSlide key={idx}>
                    <div className="aspect-square rounded-xl overflow-hidden border-2 border-transparent cursor-pointer hover:border-brand-300 transition-all [.swiper-slide-thumb-active_&]:border-brand-500">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </div>

          {/* ─── Product Info ─── */}
          <div className="p-8 lg:p-12 flex flex-col">
            <p className="text-sm font-bold text-brand-500 tracking-widest uppercase mb-2">
              {product.brand || 'Premium Badminton'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3 leading-tight">{product.name}</h1>

            {/* Rating */}
            {product.averageRating > 0 && (
              <div className="flex items-center gap-2 mb-5">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.round(product.averageRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                  ))}
                </div>
                <span className="text-sm text-slate-500">{product.averageRating} ({product.reviewCount} đánh giá)</span>
              </div>
            )}

            {/* Price */}
            <div className="mb-6">
              {product.sale_price ? (
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-extrabold text-red-600">{formatPrice(product.sale_price)}</span>
                  <span className="text-lg text-slate-400 line-through">{formatPrice(product.price)}</span>
                </div>
              ) : (
                <span className="text-3xl font-extrabold text-slate-900">{formatPrice(product.price)}</span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-slate-500 text-sm leading-relaxed mb-6">{product.description}</p>
            )}

            {/* Specs Grid */}
            <div className="mb-8">
              <h3 className="text-sm font-bold text-slate-800 mb-3">Thông số kỹ thuật</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Trọng lượng', value: product.weight },
                  { label: 'Kích thước cán', value: product.grip_size },
                  { label: 'Điểm cân bằng', value: product.balance_point },
                  { label: 'Độ cứng đũa', value: product.shaft_flexibility },
                  { label: 'Mức căng tối đa', value: product.max_tension ? `${product.max_tension} lbs` : null },
                  { label: 'Trình độ', value: product.skill_level },
                ].filter(s => s.value).map(spec => (
                  <div key={spec.label} className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">{spec.label}</span>
                    <span className="font-semibold text-slate-800 text-sm">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stock */}
            <div className="mb-5">
              {isOutOfStock ? (
                <span className="text-red-500 font-semibold text-sm">❌ Hết hàng</span>
              ) : product.stock <= 5 ? (
                <span className="text-amber-600 font-semibold text-sm">⚠️ Chỉ còn {product.stock} sản phẩm</span>
              ) : (
                <span className="text-emerald-600 font-semibold text-sm">✅ Còn hàng ({product.stock})</span>
              )}
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex items-center gap-4 mt-auto">
              <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3.5 hover:bg-slate-100 transition text-slate-500">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 py-3.5 border-x border-slate-200 font-semibold min-w-[50px] text-center text-sm">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))} className="px-4 py-3.5 hover:bg-slate-100 transition text-slate-500">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={addToCart}
                disabled={adding || isOutOfStock}
                className="flex-1 bg-gradient-to-r from-brand-500 to-brand-700 text-white py-4 rounded-2xl font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2.5 disabled:opacity-50 shadow-lg shadow-brand-200"
              >
                <ShoppingCart className="w-5 h-5" />
                {isOutOfStock ? 'Hết hàng' : adding ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
              </button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-100">
              {[
                { icon: Shield, label: 'Chính hãng 100%' },
                { icon: Truck, label: 'Giao hàng nhanh' },
                { icon: RotateCcw, label: 'Đổi trả 7 ngày' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="text-center">
                  <Icon className="w-5 h-5 text-brand-500 mx-auto mb-1" />
                  <p className="text-[10px] font-medium text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      {product.reviews && product.reviews.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8"
        >
          <h2 className="text-xl font-extrabold text-slate-900 mb-6">
            Đánh giá ({product.reviewCount})
          </h2>
          <div className="space-y-4">
            {product.reviews.map((review: any) => (
              <div key={review._id} className="border-b border-slate-50 pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-slate-700">{review.user?.name || 'Ẩn danh'}</span>
                  <span className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString('vi-VN')}</span>
                </div>
                {review.comment && <p className="text-sm text-slate-600">{review.comment}</p>}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Related Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 mb-6">Sản phẩm tương tự</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {product.relatedProducts.map((p: any) => (
              <Link key={p._id} to={`/products/${p._id}`} className="group bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-lg transition-all">
                <div className="aspect-square bg-slate-50 overflow-hidden">
                  <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold text-slate-800 line-clamp-2 mb-1">{p.name}</p>
                  <p className="text-sm font-bold text-brand-600">{formatPrice(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
