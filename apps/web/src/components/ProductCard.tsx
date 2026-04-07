import { Link } from 'react-router-dom';
import { Heart, Star, ShoppingCart } from 'lucide-react';

interface ProductCardProps {
  product: any;
  onAddToWishlist?: (id: string) => void;
  isWishlisted?: boolean;
}

export default function ProductCard({ product, onAddToWishlist, isWishlisted }: ProductCardProps) {
  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const discount = product.sale_price
    ? Math.round(((product.price - product.sale_price) / product.price) * 100)
    : 0;

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 overflow-hidden">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.is_hot && (
          <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">🔥 Hot</span>
        )}
        {product.is_new && (
          <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full">✨ Mới</span>
        )}
        {discount > 0 && (
          <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full">-{discount}%</span>
        )}
      </div>

      {/* Wishlist Button */}
      {onAddToWishlist && (
        <button
          onClick={(e) => { e.preventDefault(); onAddToWishlist(product._id); }}
          className="absolute top-3 right-3 z-10 p-2 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-400'}`}
          />
        </button>
      )}

      {/* Image */}
      <Link to={`/products/${product._id}`} className="flex flex-col flex-1">
        <div className="aspect-square bg-gray-50 overflow-hidden">
          <img
            src={product.image_url || 'https://via.placeholder.com/400?text=Vợt+Cầu+Lông'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col flex-1">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-1">
            {product.brand || 'Thương hiệu'}
          </p>
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 mb-2">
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
            <div className="flex items-center gap-2">
              {product.sale_price ? (
                <>
                  <span className="font-bold text-lg text-red-600">{formatPrice(product.sale_price)}</span>
                  <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
                </>
              ) : (
                <span className="font-bold text-lg text-blue-600">{formatPrice(product.price)}</span>
              )}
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
