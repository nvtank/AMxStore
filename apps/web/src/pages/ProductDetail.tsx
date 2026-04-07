import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [adding, setAdding] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => {
      setProduct(res.data);
      setSelectedImage(0);
      setQuantity(1);
    });
  }, [id]);

  const addToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setAdding(true);
      await api.post('/cart/add', { productId: id, quantity });
      alert('Đã thêm sản phẩm vào giỏ hàng!');
    } catch {
      alert('Có lỗi xảy ra!');
    } finally {
      setAdding(false);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (!product) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-gray-200 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4" />
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-6 bg-gray-200 rounded w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  const images = product.images?.length > 0
    ? product.images
    : [product.image_url || 'https://via.placeholder.com/600?text=Image'];

  const isOutOfStock = product.stock !== undefined && product.stock <= 0;

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Image Gallery */}
          <div className="bg-gray-50 p-6">
            <div
              className="relative aspect-square rounded-2xl overflow-hidden cursor-zoom-in mb-4"
              onClick={() => setIsZoomed(!isZoomed)}
            >
              <img
                src={images[selectedImage]}
                alt={product.name}
                className={`w-full h-full object-contain transition-transform duration-300 ${
                  isZoomed ? 'scale-150' : 'scale-100'
                }`}
              />
              <div className="absolute top-3 right-3 p-2 bg-white/80 rounded-full">
                <ZoomIn className="w-4 h-4 text-gray-500" />
              </div>
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {images.map((img: string, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                      selectedImage === idx ? 'border-blue-500' : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="p-8 md:p-12 flex flex-col justify-center">
            <div className="text-sm font-semibold text-blue-600 tracking-wider uppercase mb-2">
              {product.brand || 'Dòng Vợt Cao Cấp'}
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 mb-3">{product.name}</h1>

            {/* Rating */}
            {product.averageRating > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.round(product.averageRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-500">
                  {product.averageRating} ({product.reviewCount} đánh giá)
                </span>
              </div>
            )}

            {/* Price */}
            <div className="mb-6">
              {product.sale_price ? (
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-bold text-red-600">{formatPrice(product.sale_price)}</span>
                  <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                  <span className="bg-red-100 text-red-600 text-sm font-bold px-2 py-1 rounded">
                    -{Math.round(((product.price - product.sale_price) / product.price) * 100)}%
                  </span>
                </div>
              ) : (
                <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="text-gray-600 text-sm mb-6 leading-relaxed">{product.description}</p>
            )}

            {/* Specs */}
            <div className="space-y-4 mb-8">
              <h3 className="font-semibold text-gray-900">Thông số kỹ thuật</h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Trọng lượng', value: product.weight },
                  { label: 'Kích thước cán', value: product.grip_size },
                  { label: 'Điểm cân bằng', value: product.balance_point },
                  { label: 'Độ cứng đũa', value: product.shaft_flexibility },
                  { label: 'Mức căng tối đa', value: product.max_tension ? `${product.max_tension} lbs` : null },
                  { label: 'Trình độ', value: product.skill_level },
                ].filter(spec => spec.value).map(spec => (
                  <div key={spec.label} className="bg-gray-50 p-3 rounded-lg border">
                    <span className="block text-xs text-gray-500">{spec.label}</span>
                    <span className="font-semibold text-gray-900 text-sm">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stock Status */}
            <div className="mb-4">
              {isOutOfStock ? (
                <span className="text-red-500 font-medium">❌ Hết hàng</span>
              ) : product.stock <= 5 ? (
                <span className="text-orange-500 font-medium">⚠️ Chỉ còn {product.stock} sản phẩm</span>
              ) : (
                <span className="text-green-600 font-medium">✅ Còn hàng ({product.stock})</span>
              )}
            </div>

            {/* Quantity + Add to Cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 hover:bg-gray-50 transition text-lg font-medium"
                >
                  -
                </button>
                <span className="px-4 py-3 border-x font-medium min-w-[50px] text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
                  className="px-4 py-3 hover:bg-gray-50 transition text-lg font-medium"
                >
                  +
                </button>
              </div>

              <button
                onClick={addToCart}
                disabled={adding || isOutOfStock}
                className="flex-1 bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-5 h-5" />
                {isOutOfStock ? 'Hết hàng' : adding ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      {product.reviews && product.reviews.length > 0 && (
        <div className="bg-white rounded-3xl shadow-sm border p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Đánh giá ({product.reviewCount})
          </h2>
          <div className="space-y-4">
            {product.reviews.map((review: any) => (
              <div key={review._id} className="border-b pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{review.user?.name || 'Ẩn danh'}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                {review.comment && <p className="text-sm text-gray-600">{review.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Sản phẩm tương tự</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {product.relatedProducts.map((p: any) => (
              <Link
                key={p._id}
                to={`/products/${p._id}`}
                className="bg-white rounded-xl border p-3 hover:shadow-lg transition group"
              >
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="w-full aspect-square object-cover rounded-lg mb-2 group-hover:scale-105 transition-transform"
                />
                <p className="text-sm font-medium text-gray-900 line-clamp-2">{p.name}</p>
                <p className="text-sm font-bold text-blue-600 mt-1">{formatPrice(p.price)}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
