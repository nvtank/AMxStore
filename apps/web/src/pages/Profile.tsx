import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Package } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';

export default function Profile() {
  const { user, updateUser } = useAuthStore();
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { name: user?.name, phone: user?.phone, shipping_address: user?.shipping_address }
  });
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    // Reset form when user info is loaded
    reset({ name: user?.name, phone: user?.phone, shipping_address: user?.shipping_address });
    
    // Fetch orders
    api.get('/orders/my-orders').then(res => setOrders(res.data));
  }, [user, reset]);

  const onSubmit = async (data: any) => {
    try {
      const res = await api.put('/auth/profile', data);
      updateUser(res.data);
      alert('Cập nhật thành công!');
    } catch {
      alert('Lỗi cập nhật');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'SHIPPED': return 'bg-blue-100 text-blue-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1 border rounded-3xl bg-white p-8 shadow-sm h-fit">
        <h2 className="text-2xl font-bold mb-6 text-gray-900">Thông Tin Cá Nhân</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="text" value={user?.email} disabled className="w-full border p-2 rounded bg-gray-100 text-gray-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Họ Tên</label>
            <input {...register('name')} className="w-full border p-2 rounded focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
            <input {...register('phone')} className="w-full border p-2 rounded focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ giao hàng</label>
            <textarea {...register('shipping_address')} className="w-full border p-2 rounded focus:ring-blue-500" rows={3} />
          </div>
          <button type="submit" className="w-full bg-gray-900 text-white p-3 rounded font-medium hover:bg-gray-800">
            Lưu thay đổi
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 border rounded-3xl bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-bold mb-6 text-gray-900 flex items-center gap-2">
          <Package /> Trạng Thái Đơn Hàng
        </h2>
        {orders.length === 0 ? (
          <p className="text-gray-500">Bạn chưa có đơn hàng nào.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="border rounded-xl p-5 hover:bg-gray-50 transition border-gray-100 shadow-sm">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-xs text-gray-500">Mã đơn: {order._id}</span>
                    <p className="font-semibold text-gray-900">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
                <div className="space-y-2">
                  {order.items.map((item: any) => (
                    <div key={item._id} className="flex justify-between text-sm text-gray-600">
                      <span>{item.quantity} x {item.product?.name || 'Sản phẩm đã bị xóa'}</span>
                      <span className="font-medium text-gray-900">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t flex justify-between font-bold text-gray-900">
                  <span>Tổng tiền</span>
                  <span className="text-blue-600">
                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total_amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
