import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus } from 'lucide-react';
import api from '../api/axios';

export default function Cart() {
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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
    try {
      await api.put(`/cart/update/${productId}`, { quantity });
      fetchCart();
    } catch (e: any) {
      alert(e.response?.data?.message || 'Lỗi cập nhật số lượng');
    }
  };

  const handleRemove = async (productId: string) => {
    await api.delete(`/cart/remove/${productId}`);
    fetchCart();
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl shadow-sm border p-8 animate-pulse">
        <div className="h-8 bg-gray-200 rounded w-1/3 mb-8" />
        {[1, 2, 3].map(i => (
          <div key={i} className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 bg-gray-200 rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="bg-white rounded-3xl shadow-sm border p-12 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Giỏ hàng trống</h2>
        <p className="text-gray-500 mb-6">Hãy chọn vài cây vợt bạn yêu thích nhé!</p>
        <button
          onClick={() => navigate('/products')}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition"
        >
          Khám phá sản phẩm
        </button>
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
      <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Giỏ Hàng ({cart.items.length} sản phẩm)
        </h1>

        <div className="space-y-4">
          {cart.items.map((item: any) => (
            item.product && (
              <div key={item.product._id} className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition border">
                <img
                  src={item.product.image_url}
                  alt={item.product.name}
                  className="w-20 h-20 object-cover rounded-lg bg-gray-100"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{item.product.name}</h3>
                  <p className="text-sm text-gray-500">{item.product.brand}</p>
                  <p className="font-bold text-blue-600 mt-1">
                    {formatPrice(item.product.sale_price || item.product.price)}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center border rounded-lg overflow-hidden">
                  <button
                    onClick={() => handleUpdateQuantity(item.product._id, item.quantity - 1)}
                    className="p-2 hover:bg-gray-100 transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 py-2 font-medium border-x min-w-[40px] text-center text-sm">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleUpdateQuantity(item.product._id, item.quantity + 1)}
                    className="p-2 hover:bg-gray-100 transition"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <span className="font-bold text-gray-900 min-w-[100px] text-right">
                  {formatPrice((item.product.sale_price || item.product.price) * item.quantity)}
                </span>

                <button
                  onClick={() => handleRemove(item.product._id)}
                  className="text-red-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            )
          ))}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-white rounded-3xl shadow-sm border p-8 h-fit sticky top-24">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Tổng đơn hàng</h2>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Tạm tính</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Phí vận chuyển</span>
            <span>{shippingFee === 0 ? <span className="text-green-600 font-medium">Miễn phí</span> : formatPrice(shippingFee)}</span>
          </div>
          {subtotal < 2000000 && (
            <p className="text-xs text-gray-400">
              Mua thêm {formatPrice(2000000 - subtotal)} để được miễn phí vận chuyển
            </p>
          )}
          <div className="border-t pt-3 flex justify-between font-bold text-lg text-gray-900">
            <span>Tổng cộng</span>
            <span className="text-blue-600">{formatPrice(total)}</span>
          </div>
        </div>

        <button
          onClick={() => navigate('/checkout')}
          className="w-full mt-6 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition"
        >
          Tiến hành thanh toán
        </button>
      </div>
    </div>
  );
}
