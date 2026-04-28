import { useEffect, useState } from 'react';
import { TrendingUp, ShoppingBag, Users, Package } from 'lucide-react';
import api from '../../api/axios';

export default function AdminOverview() {
  const [stats, setStats] = useState({ orders: 0, revenue: 0, users: 0, products: 0 });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    api.get('/orders').then(res => {
      const orders = res.data;
      setRecentOrders(orders.slice(0, 5));
      setStats(prev => ({
        ...prev,
        orders: orders.length,
        revenue: orders.reduce((sum: number, o: any) => sum + (o.total_amount || 0), 0),
      }));
    });
    api.get('/products').then(res => {
      const data = res.data.data || res.data;
      setStats(prev => ({ ...prev, products: Array.isArray(data) ? data.length : 0 }));
    });
  }, []);

  const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const cards = [
    { label: 'Tổng doanh thu', value: formatPrice(stats.revenue), icon: TrendingUp, color: 'bg-green-50 text-green-600' },
    { label: 'Đơn hàng', value: stats.orders, icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' },
    { label: 'Sản phẩm', value: stats.products, icon: Package, color: 'bg-purple-50 text-purple-600' },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">Tổng quan</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl border p-6 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.color}`}>
              <card.icon className="w-6 h-6" />
            </div>
            <div><p className="text-sm text-gray-500">{card.label}</p><p className="text-2xl font-bold text-gray-900">{card.value}</p></div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border p-6">
        <h2 className="text-lg font-bold mb-4">Đơn hàng gần đây</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead><tr className="border-b bg-gray-50 text-sm text-gray-500">
              <th className="p-3">Mã đơn</th><th className="p-3">Khách hàng</th><th className="p-3">Tổng tiền</th><th className="p-3">Trạng thái</th>
            </tr></thead>
            <tbody>
              {recentOrders.map(o => (
                <tr key={o._id} className="border-b text-sm">
                  <td className="p-3 text-gray-500">{o._id?.slice(-8)}</td>
                  <td className="p-3 font-medium">{o.user?.email || o.user?.name}</td>
                  <td className="p-3">{formatPrice(o.total_amount)}</td>
                  <td className="p-3"><span className={`px-2 py-1 rounded-full text-xs font-bold ${o.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : o.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>{o.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
