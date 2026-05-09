import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'motion/react';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { toast } from '../store/useToastStore';

interface ProductCardProps {
  product: any;
  onAddToWishlist?: (id: string) => void;
  isWishlisted?: boolean;
}

export default function ProductCard({ product, onAddToWishlist, isWishlisted }: ProductCardProps) {
  const [addingToCart, setAddingToCart] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const { user } = useAuthStore();
  const { fetchCartCount } = useCartStore();
  const navigate = useNavigate();

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const discount = product.sale_price
    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
    : 0;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    if (product.stock <= 0) return;
    setAddingToCart(true);
    try {
      await api.post('/cart/add', { productId: product._id, quantity: 1 });
      await fetchCartCount();
      toast.success(`Đã thêm "${product.name}" vào giỏ hàng!`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể thêm vào giỏ hàng');
    } finally {
      setAddingToCart(false);
    }
  };

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="group relative flex flex-col bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:shadow-brand-100/40 transition-shadow duration-300"
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {product.is_hot && (
          <span className="bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
            🔥 Hot
          </span>
        )}
        {product.is_new && (
          <span className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
            ✨ Mới
          </span>
        )}
        {discount > 0 && (
          <span className="bg-gradient-to-r from-red-500 to-rose-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg shadow-sm">
            -{discount}%
          </span>
        )}
      </div>

      {/* Wishlist */}
      {onAddToWishlist && (
        <button
          onClick={(e) => { e.preventDefault(); onAddToWishlist(product._id); }}
          className="absolute top-3 right-3 z-10 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white hover:shadow-md transition-all"
        >
          <Heart className={`w-4 h-4 transition-colors ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
        </button>
      )}

      <Link to={`/products/${product._id}`} className="flex flex-col flex-1">
        {/* Image */}
        <div className="aspect-square bg-slate-50 overflow-hidden relative">
          {!imgLoaded && (
            <div className="absolute inset-0 bg-gradient-to-r from-slate-100 via-slate-50 to-slate-100 animate-shimmer bg-[length:400%_100%]" />
          )}
          <img
            src={product.image_url || 'https://placehold.co/400x400?text=Vợt'}
            alt={product.name}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
          />
          {/* Quick cart overlay */}
          {product.stock > 0 && (
            <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 p-3">
              <button
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="w-full bg-brand-600/95 backdrop-blur-sm text-white py-3 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 hover:bg-brand-700 transition shadow-lg"
              >
                {addingToCart ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <ShoppingCart className="w-3.5 h-3.5" />
                )}
                Thêm vào giỏ
              </button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <p className="text-[10px] font-bold text-brand-500 uppercase tracking-widest mb-1">
            {product.brand || 'Premium'}
          </p>
          <h3 className="font-semibold text-slate-800 group-hover:text-brand-600 transition-colors line-clamp-2 mb-2 text-sm leading-snug">
            {product.name}
          </h3>

          {product.averageRating > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium text-slate-500">
                {product.averageRating} ({product.reviewCount})
              </span>
            </div>
          )}

          <div className="mt-auto pt-3 border-t border-slate-50">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {product.sale_price ? (
                  <>
                    <span className="font-bold text-base text-red-600">{formatPrice(product.sale_price)}</span>
                    <span className="text-xs text-slate-400 line-through">{formatPrice(product.price)}</span>
                  </>
                ) : (
                  <span className="font-bold text-base text-brand-600">{formatPrice(product.price)}</span>
                )}
              </div>
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock <= 0}
                className="sm:hidden p-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition disabled:opacity-40"
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
            </div>
            {product.stock !== undefined && product.stock <= 0 && (
              <span className="text-xs text-red-500 font-medium mt-1 block">Hết hàng</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
