import { useEffect, useState } from 'react';
import { TrendingUp, ShoppingBag, Package, Users, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const STATUS_COLORS: Record<string, string> = {
  PENDING:    'bg-yellow-100 text-yellow-700',
  PROCESSING: 'bg-blue-100 text-blue-700',
  SHIPPED:    'bg-indigo-100 text-indigo-700',
  DELIVERED:  'bg-green-100 text-green-700',
  CANCELLED:  'bg-red-100 text-red-700',
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ xử lý', PROCESSING: 'Đang xử lý',
  SHIPPED: 'Đang giao', DELIVERED: 'Đã giao', CANCELLED: 'Đã hủy',
};

export default function AdminOverview() {
  const [stats, setStats] = useState({
    orders: 0, revenue: 0, users: 0, products: 0,
    pendingOrders: 0, deliveredOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/orders'),
      api.get('/products', { params: { limit: 1 } }),
      api.get('/auth/users'),
    ]).then(([ordersRes, productsRes, usersRes]) => {
      const orders = ordersRes.data;
      const revenue = orders.reduce((sum: number, o: any) => sum + (o.total_amount || 0), 0);
      const pendingOrders = orders.filter((o: any) => o.status === 'PENDING').length;
      const deliveredOrders = orders.filter((o: any) => o.status === 'DELIVERED').length;
      const productsCount = productsRes.data?.total || (Array.isArray(productsRes.data?.data) ? productsRes.data.data.length : 0);

      setStats({
        orders: orders.length,
        revenue,
        users: (usersRes.data || []).length,
        products: productsCount,
        pendingOrders,
        deliveredOrders,
      });
      setRecentOrders(orders.slice(0, 8));
    }).catch(console.error)
    .finally(() => setLoading(false));
  }, []);

  const formatPrice = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  const cards = [
    {
      label: 'Tổng doanh thu',
      value: formatPrice(stats.revenue),
      icon: TrendingUp,
      bg: 'from-green-500 to-emerald-600',
      sub: `${stats.deliveredOrders} đơn đã giao`,
    },
    {
      label: 'Đơn hàng',
      value: stats.orders,
      icon: ShoppingBag,
      bg: 'from-blue-500 to-indigo-600',
      sub: `${stats.pendingOrders} đơn đang chờ`,
    },
    {
      label: 'Sản phẩm',
      value: stats.products,
      icon: Package,
      bg: 'from-purple-500 to-violet-600',
      sub: 'Đang bán',
    },
    {
      label: 'Thành viên',
      value: stats.users,
      icon: Users,
      bg: 'from-orange-500 to-rose-600',
      sub: 'Tổng người dùng',
    },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-gray-900">Tổng quan hệ thống</h1>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => (
          <div
            key={card.label}
            className={`relative bg-gradient-to-br ${card.bg} rounded-3xl p-6 text-white shadow-lg overflow-hidden`}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center mb-4">
                <card.icon className="w-6 h-6" />
              </div>
              <p className="text-white/80 text-sm font-medium mb-1">{card.label}</p>
              {loading ? (
                <div className="h-8 bg-white/20 rounded animate-pulse w-3/4" />
              ) : (
                <p className="text-2xl font-black">{card.value}</p>
              )}
              <p className="text-white/60 text-xs mt-2">{card.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Auto Confirm Payments */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Tự động xác nhận thanh toán</h3>
            <p className="text-sm text-gray-600">Tự động xác nhận các đơn BANK_TRANSFER pending sau 5 phút</p>
          </div>
          <button
            onClick={async () => {
              try {
                const res = await api.post('/orders/auto-confirm-payments');
                alert(`✅ Đã xác nhận ${res.data.confirmed} đơn hàng!`);
                window.location.reload();
              } catch (error) {
                alert('❌ Lỗi khi xác nhận thanh toán');
              }
            }}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold text-sm transition flex items-center gap-2"
          >
            <TrendingUp className="w-4 h-4" />
            Xác nhận ngay
          </button>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-lg font-bold text-gray-900">Đơn hàng gần đây</h2>
          <Link
            to="/admin/orders"
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-semibold"
          >
            Xem tất cả <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1,2,3,4].map(i => <div key={i} className="h-14 bg-gray-100 rounded-xl" />)}
          </div>
        ) : (
          <div className="divide-y">
            {recentOrders.length === 0 ? (
              <p className="text-center text-gray-400 py-12">Chưa có đơn hàng nào</p>
            ) : (
              recentOrders.map(order => (
                <div key={order._id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">
                      {order.user?.name || order.user?.email}
                    </p>
                    <p className="text-xs text-gray-400 font-mono mt-0.5">#{order._id?.slice(-8)}</p>
                  </div>
                  <p className="font-semibold text-blue-600 text-sm shrink-0">{formatPrice(order.total_amount)}</p>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-700'}`}>
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                  <p className="text-xs text-gray-400 shrink-0">
                    {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
