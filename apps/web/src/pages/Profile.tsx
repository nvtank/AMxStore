import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Package, User, Phone, MapPin, Save } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from '../store/useToastStore';

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  PENDING: { label: 'Chờ xử lý', color: 'bg-yellow-100 text-yellow-800' },
  PROCESSING: { label: 'Đang xử lý', color: 'bg-blue-100 text-blue-800' },
  SHIPPED: { label: 'Đang giao', color: 'bg-indigo-100 text-indigo-800' },
  DELIVERED: { label: 'Đã giao', color: 'bg-green-100 text-green-800' },
  CANCELLED: { label: 'Đã hủy', color: 'bg-red-100 text-red-800' },
};

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm({
    defaultValues: { name: user?.name, phone: user?.phone, shipping_address: user?.shipping_address }
  });
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    reset({ name: user?.name, phone: user?.phone, shipping_address: user?.shipping_address });
    api.get('/orders/my-orders')
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  }, [user, reset]);

  const onSubmit = async (data: any) => {
    try {
      const res = await api.put('/auth/profile', data);
      updateUser(res.data);
      toast.success('Cập nhật thông tin thành công!');
    } catch {
      toast.error('Lỗi khi cập nhật thông tin');
    }
  };

  const formatPrice = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Trang cá nhân</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Form */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-3xl border shadow-sm p-8">
            {/* Avatar */}
            <div className="flex flex-col items-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-blue-200">
                <span className="text-white text-3xl font-black">
                  {(user?.name || user?.email)?.[0]?.toUpperCase()}
                </span>
              </div>
              <p className="font-bold text-gray-900">{user?.name || 'Người dùng'}</p>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <span className={`mt-2 px-3 py-1 rounded-full text-xs font-bold ${user?.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                {user?.role === 'ADMIN' ? '👑 Admin' : '👤 Khách hàng'}
              </span>
            </div>

            <h2 className="text-lg font-bold text-gray-900 mb-5">Thông tin cá nhân</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                <input
                  value={user?.email || ''}
                  disabled
                  className="w-full border border-gray-100 rounded-xl p-3 text-sm bg-gray-50 text-gray-400 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <User className="inline w-3.5 h-3.5 mr-1" />
                  Họ tên
                </label>
                <input
                  {...register('name')}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="Nguyễn Văn A"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <Phone className="inline w-3.5 h-3.5 mr-1" />
                  Số điện thoại
                </label>
                <input
                  {...register('phone')}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  placeholder="0909 123 456"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  <MapPin className="inline w-3.5 h-3.5 mr-1" />
                  Địa chỉ giao hàng
                </label>
                <textarea
                  {...register('shipping_address')}
                  className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                  rows={3}
                  placeholder="123 Đường ABC, Quận 1, TP.HCM"
                />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-md shadow-blue-200 disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </form>
          </div>
        </div>

        {/* Orders */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-3xl border shadow-sm p-8">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
              <Package className="w-5 h-5 text-blue-600" />
              Lịch sử đơn hàng
            </h2>

            {loadingOrders ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map((i) => <div key={i} className="h-24 bg-gray-100 rounded-xl" />)}
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Bạn chưa có đơn hàng nào.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const status = STATUS_LABELS[order.status] || { label: order.status, color: 'bg-gray-100 text-gray-700' };
                  return (
                    <div key={order._id} className="border border-gray-100 rounded-2xl p-5 hover:border-blue-200 hover:shadow-md transition">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <p className="text-xs text-gray-400 font-mono">#{order._id?.slice(-8)}</p>
                          <p className="font-semibold text-gray-900 mt-0.5">
                            {new Date(order.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                      <div className="space-y-1.5 mb-4">
                        {order.items?.map((item: any) => (
                          <div key={item._id} className="flex justify-between text-sm text-gray-600">
                            <span>{item.quantity} × {item.product?.name || 'Sản phẩm đã bị xóa'}</span>
                            <span className="font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-500">Tổng tiền</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            order.payment_method === 'PAYOS'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {order.payment_method === 'PAYOS' ? '🏦 PayOS' : '💵 COD'}
                          </span>
                          {order.payment_status === 'PAID' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700">
                              ✅ Đã thanh toán
                            </span>
                          )}
                          {order.payment_status === 'UNPAID' && order.payment_method === 'PAYOS' && order.status === 'PENDING' && order.checkout_url && (
                            <a
                              href={order.checkout_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 hover:bg-blue-200 transition cursor-pointer"
                            >
                              💳 Thanh toán ngay
                            </a>
                          )}
                        </div>
                        <span className="font-bold text-blue-600 text-lg">{formatPrice(order.total_amount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
