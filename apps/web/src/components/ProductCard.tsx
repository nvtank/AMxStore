import { Link, useNavigate } from 'react-router-dom';
import { Heart, Star, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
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
    if (!user) {
      navigate('/login');
      return;
    }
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
    <div className="group relative flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.is_hot && (
          <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">🔥 Hot</span>
        )}
        {product.is_new && (
          <span className="bg-green-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">✨ Mới</span>
        )}
        {discount > 0 && (
          <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">-{discount}%</span>
        )}
      </div>

      {/* Wishlist Button */}
      {onAddToWishlist && (
        <button
          onClick={(e) => { e.preventDefault(); onAddToWishlist(product._id); }}
          className="absolute top-3 right-3 z-10 p-1.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
          />
        </button>
      )}

      {/* Image */}
      <Link to={`/products/${product._id}`} className="flex flex-col flex-1">
        <div className="aspect-square bg-gray-50 overflow-hidden relative">
          <img
            src={product.image_url || 'https://placehold.co/400x400?text=Vợt+Cầu+Lông'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
          {/* Quick add to cart overlay */}
          {product.stock > 0 && (
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <button
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="bg-white text-gray-900 font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 hover:bg-blue-600 hover:text-white transition-colors shadow-lg"
              >
                {addingToCart ? (
                  <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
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
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">
            {product.brand || 'Thương hiệu'}
          </p>
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2 text-sm">
            {product.name}
          </h3>

          {/* Rating */}
          {product.averageRating > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-medium text-gray-600">
                {product.averageRating} ({product.reviewCount})
              </span>
            </div>
          )}

          {/* Price & Stock */}
          <div className="mt-auto pt-3 border-t border-gray-50">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {product.sale_price ? (
                  <>
                    <span className="font-bold text-base text-red-600">{formatPrice(product.sale_price)}</span>
                    <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
                  </>
                ) : (
                  <span className="font-bold text-base text-blue-600">{formatPrice(product.price)}</span>
                )}
              </div>
              {/* Mobile add to cart button */}
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock <= 0}
                className="sm:hidden p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-40"
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
            </div>
            {product.stock !== undefined && product.stock <= 0 && (
              <span className="text-xs text-red-500 font-medium mt-1 block">Hết hàng</span>
            )}
            {product.stock > 0 && product.stock <= 5 && (
              <span className="text-xs text-orange-500 font-medium mt-1 block">Chỉ còn {product.stock} sản phẩm</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}
