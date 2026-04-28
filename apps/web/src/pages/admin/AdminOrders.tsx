import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => { fetchOrders(); }, [filterStatus]);

  const fetchOrders = () => {
    const params = filterStatus ? { status: filterStatus } : {};
    api.get('/orders', { params }).then(res => setOrders(res.data));
  };

  const updateStatus = async (id: string, status: string) => {
    await api.put(`/orders/${id}/status`, { status });
    fetchOrders();
  };

  const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Quản lý đơn hàng</h1>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="border rounded-lg px-3 py-2 text-sm bg-white">
          <option value="">Tất cả</option>
          <option value="PENDING">Chờ xử lý</option>
          <option value="PROCESSING">Đang xử lý</option>
          <option value="SHIPPED">Đang giao</option>
          <option value="DELIVERED">Đã giao</option>
          <option value="CANCELLED">Đã hủy</option>
        </select>
      </div>
      <div className="bg-white rounded-2xl border overflow-hidden">
        <table className="w-full text-left">
          <thead><tr className="bg-gray-50 border-b text-sm text-gray-500">
            <th className="p-4">Mã đơn</th><th className="p-4">Khách hàng</th><th className="p-4">Tổng tiền</th><th className="p-4">Thanh toán</th><th className="p-4">Trạng thái</th><th className="p-4">Hành động</th>
          </tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o._id} className="border-b text-sm hover:bg-gray-50">
                <td className="p-4 text-gray-500 font-mono">{o._id?.slice(-8)}</td>
                <td className="p-4"><div><p className="font-medium">{o.user?.name || o.user?.email}</p><p className="text-xs text-gray-400">{o.shipping_phone}</p></div></td>
                <td className="p-4 font-medium">{formatPrice(o.total_amount)}</td>
                <td className="p-4"><span className={`text-xs font-bold ${o.payment_status === 'PAID' ? 'text-green-600' : 'text-orange-500'}`}>{o.payment_status || 'UNPAID'}</span></td>
                <td className="p-4"><span className={`px-2 py-1 rounded-full text-xs font-bold ${o.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : o.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>{o.status}</span></td>
                <td className="p-4">
                  <select value={o.status} onChange={e => updateStatus(o._id, e.target.value)} className="border rounded px-2 py-1 text-xs bg-gray-50">
                    <option value="PENDING">PENDING</option><option value="PROCESSING">PROCESSING</option><option value="SHIPPED">SHIPPED</option><option value="DELIVERED">DELIVERED</option><option value="CANCELLED">CANCELLED</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
