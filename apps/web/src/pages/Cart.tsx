import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import api from '../api/axios';

export default function Cart() {
  const [cart, setCart] = useState<any>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const navigate = useNavigate();

  const fetchCart = () => {
    api.get('/cart').then((res) => setCart(res.data));
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleRemove = async (productId: string) => {
    await api.delete(`/cart/remove/${productId}`);
    fetchCart();
  };

  const handleCheckout = async () => {
    try {
      setCheckoutLoading(true);
      await api.post('/orders');
      alert('Thanh toán thành công! Đơn hàng của bạn đã được ghi nhận.');
      navigate('/profile');
    } catch (e: any) {
      alert(e.response?.data?.message || 'Có lỗi xảy ra trong quá trình thanh toán.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (!cart) return <div>Đang tải...</div>;

  const total = cart.items?.reduce((sum: number, item: any) => sum + (item.product?.price || 0) * item.quantity, 0);

  return (
    <div className="bg-white rounded-3xl shadow-sm border p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Giỏ Hàng Của Bạn</h1>
      
      {(!cart.items || cart.items.length === 0) ? (
        <div className="text-center py-12 text-gray-500">
          Giỏ hàng trống. Hãy chọn vài cây vợt nhé!
        </div>
      ) : (
        <div className="space-y-6">
          {cart.items.map((item: any) => (
            item.product && (
              <div key={item.product._id} className="flex items-center justify-between border-b pb-4">
                <div className="flex items-center gap-4">
                  <img src={item.product.image_url} alt={item.product.name} className="w-20 h-20 object-cover rounded bg-gray-100" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.product.name}</h3>
                    <p className="text-sm text-gray-500">{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.product.price)} x {item.quantity}</p>
                  </div>
                </div>
                <button onClick={() => handleRemove(item.product._id)} className="text-red-500 hover:bg-red-50 p-2 rounded">
                  <Trash2 />
                </button>
              </div>
            )
          ))}
          <div className="pt-6 flex justify-between items-center text-xl font-bold text-gray-900">
            <span>Tổng số tiền:</span>
            <span>{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(total || 0)}</span>
          </div>
          <button 
            onClick={handleCheckout} 
            disabled={checkoutLoading}
            className="w-full mt-4 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition"
          >
            {checkoutLoading ? 'Đang xử lý...' : 'Thanh Toán Ngay'}
          </button>
        </div>
      )}
    </div>
  );
}
