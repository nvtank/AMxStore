import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { useCartStore } from '../store/useCartStore';
import { toast } from '../store/useToastStore';

export default function Cart() {
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { fetchCartCount } = useCartStore();

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleUpdateQuantity = async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemove(productId);
      return;
    }
    try {
      await api.put(`/cart/update/${productId}`, { quantity });
      fetchCart();
      fetchCartCount();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Lỗi cập nhật số lượng');
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      await api.delete(`/cart/remove/${productId}`);
      fetchCart();
      fetchCartCount();
      toast.info('Đã xóa sản phẩm khỏi giỏ hàng');
    } catch {
      toast.error('Lỗi xóa sản phẩm');
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border p-8 animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-8" />
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 bg-gray-200 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white rounded-3xl shadow-sm border p-8 h-fit animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/2 mb-6" />
          {[1,2,3].map(i => <div key={i} className="h-4 bg-gray-200 rounded mb-4" />)}
          <div className="h-12 bg-gray-200 rounded-xl mt-6" />
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-12 h-12 text-blue-400" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Giỏ hàng trống</h2>
        <p className="text-gray-500 mb-8 max-w-sm">Hãy chọn vài cây vợt bạn yêu thích và thêm vào giỏ hàng nhé!</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:opacity-90 transition shadow-lg shadow-blue-200"
        >
          Khám phá sản phẩm <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const subtotal = cart.items.reduce(
    (sum: number, item: any) => sum + ((item.product?.sale_price || item.product?.price || 0) * item.quantity),
    0
  );
  const shippingFee = subtotal >= 2000000 ? 0 : subtotal >= 500000 ? 20000 : 30000;
  const total = subtotal + shippingFee;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Cart Items */}
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">
          Giỏ hàng <span className="text-lg font-normal text-gray-500">({cart.items.length} sản phẩm)</span>
        </h1>

        <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
          {cart.items.map((item: any, idx: number) =>
            item.product ? (
              <div
                key={item.product._id}
                className={`flex items-center gap-4 p-5 hover:bg-gray-50 transition ${idx < cart.items.length - 1 ? 'border-b' : ''}`}
              >
                {/* Product Image */}
                <Link to={`/products/${item.product._id}`} className="shrink-0">
                  <img
                    src={item.product.image_url || 'https://placehold.co/80'}
                    alt={item.product.name}
                    className="w-20 h-20 object-cover rounded-xl bg-gray-100 hover:opacity-80 transition"
                  />
                </Link>

                {/* Product Info */}
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item.product._id}`}>
                    <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition truncate">{item.product.name}</h3>
                  </Link>
                  <p className="text-sm text-gray-500">{item.product.brand}</p>
                  <div className="flex items-center gap-2 mt-1">
                    {item.product.sale_price ? (
                      <>
                        <span className="font-bold text-red-600">{formatPrice(item.product.sale_price)}</span>
                        <span className="text-xs text-gray-400 line-through">{formatPrice(item.product.price)}</span>
                      </>
                    ) : (
                      <span className="font-bold text-blue-600">{formatPrice(item.product.price)}</span>
                    )}
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden shrink-0">
                  <button
                    onClick={() => handleUpdateQuantity(item.product._id, item.quantity - 1)}
                    className="p-2.5 hover:bg-gray-100 transition text-gray-600"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 py-2 font-semibold border-x min-w-[42px] text-center text-sm">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdateQuantity(item.product._id, item.quantity + 1)}
                    className="p-2.5 hover:bg-gray-100 transition text-gray-600"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Line Total */}
                <span className="font-bold text-gray-900 min-w-[110px] text-right text-sm shrink-0">
                  {formatPrice((item.product.sale_price || item.product.price) * item.quantity)}
                </span>

                {/* Remove */}
                <button
                  onClick={() => handleRemove(item.product._id)}
                  className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition shrink-0"
                  title="Xóa"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : null
          )}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-3xl shadow-sm border p-6 h-fit sticky top-24">
        <h2 className="text-xl font-bold text-gray-900 mb-5">Tóm tắt đơn hàng</h2>

        <div className="space-y-3 text-sm mb-5">
          <div className="flex justify-between text-gray-600">
            <span>Tạm tính</span>
            <span className="font-medium text-gray-900">{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Phí vận chuyển</span>
            <span>
              {shippingFee === 0 ? (
                <span className="text-green-600 font-semibold">Miễn phí 🎉</span>
              ) : formatPrice(shippingFee)}
            </span>
          </div>

          {subtotal < 2000000 && (
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
              Mua thêm <strong>{formatPrice(2000000 - subtotal)}</strong> để được <strong>miễn phí vận chuyển</strong>
            </div>
          )}

          <div className="border-t pt-3 flex justify-between font-bold text-base text-gray-900">
            <span>Tổng cộng</span>
            <span className="text-blue-600 text-lg">{formatPrice(total)}</span>
          </div>
        </div>

        <button
          onClick={() => navigate('/checkout')}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-bold hover:opacity-90 transition shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
        >
          Tiến hành thanh toán <ArrowRight className="w-4 h-4" />
        </button>

        <Link
          to="/products"
          className="block text-center text-sm text-blue-600 hover:text-blue-700 mt-4 font-medium"
        >
          ← Tiếp tục mua sắm
        </Link>
      </div>
    </div>
  );
}
