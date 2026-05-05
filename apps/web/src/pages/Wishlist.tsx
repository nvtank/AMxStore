import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import api from '../api/axios';
import { useCartStore } from '../store/useCartStore';
import { toast } from '../store/useToastStore';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { fetchCartCount } = useCartStore();

  const fetchWishlist = async () => {
    try {
      const res = await api.get('/wishlist');
      setWishlist(res.data);
    } catch {
      toast.error('Không thể tải danh sách yêu thích');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = async (productId: string) => {
    try {
      await api.post(`/wishlist/toggle/${productId}`);
      toast.info('Đã xóa khỏi danh sách yêu thích');
      fetchWishlist();
    } catch {
      toast.error('Lỗi khi xóa sản phẩm');
    }
  };

  const handleAddToCart = async (productId: string, productName: string) => {
    try {
      await api.post('/cart/add', { productId, quantity: 1 });
      await fetchCartCount();
      toast.success(`Đã thêm "${productName}" vào giỏ hàng!`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Không thể thêm vào giỏ hàng');
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Sản phẩm yêu thích</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-gray-200 rounded-2xl aspect-square" />
          ))}
        </div>
      </div>
    );
  }

  const products = wishlist?.products || [];

  if (products.length === 0) {
    return (
      <div className="text-center py-24">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="w-10 h-10 text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Chưa có sản phẩm yêu thích</h2>
        <p className="text-gray-500 mb-6">Hãy thêm sản phẩm vào danh sách yêu thích của bạn</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
        >
          Khám phá sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <Heart className="w-8 h-8 text-red-500 fill-red-500" />
          Sản phẩm yêu thích
        </h1>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
          {products.length} sản phẩm
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product: any) => (
          <div
            key={product._id}
            className="group bg-white rounded-2xl border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden"
          >
            <div className="relative aspect-square bg-gray-50 overflow-hidden">
              <Link to={`/products/${product._id}`}>
                <img
                  src={product.image_url || 'https://placehold.co/400'}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <button
                onClick={() => handleRemove(product._id)}
                className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-red-50 transition"
              >
                <Heart className="w-4 h-4 fill-red-500 text-red-500" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-xs text-gray-400 uppercase font-medium mb-1">{product.brand}</p>
              <Link to={`/products/${product._id}`}>
                <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition line-clamp-2 text-sm mb-3">
                  {product.name}
                </h3>
              </Link>
              <div className="flex items-center justify-between">
                <div>
                  {product.sale_price ? (
                    <>
                      <span className="font-bold text-red-600">{formatPrice(product.sale_price)}</span>
                      <span className="text-xs text-gray-400 line-through ml-1">{formatPrice(product.price)}</span>
                    </>
                  ) : (
                    <span className="font-bold text-blue-600">{formatPrice(product.price)}</span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleAddToCart(product._id, product.name)}
                    disabled={product.stock <= 0}
                    className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Thêm vào giỏ hàng"
                  >
                    <ShoppingCart className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleRemove(product._id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                    title="Xóa khỏi yêu thích"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {product.stock <= 0 && (
                <p className="text-xs text-red-500 font-medium mt-2">Hết hàng</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
