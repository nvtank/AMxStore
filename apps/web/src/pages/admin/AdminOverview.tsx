import { useEffect, useState } from 'react';
import { TrendingUp, ShoppingBag, Package, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const STATUS_COLORS: Record<string, string> = {
  PENDING:    'bg-amber-50 text-amber-600',
  PROCESSING: 'bg-blue-50 text-blue-600',
  SHIPPED:    'bg-indigo-50 text-indigo-600',
  DELIVERED:  'bg-emerald-50 text-emerald-700',
  CANCELLED:  'bg-red-50 text-red-500',
};
const STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ xử lý', PROCESSING: 'Đang xử lý',
  SHIPPED: 'Đang giao',  DELIVERED: 'Đã giao', CANCELLED: 'Đã hủy',
};

export default function AdminOverview() {
  const [stats, setStats] = useState({
    revenue: 0, orders: 0, products: 0, users: 0,
    pending: 0, delivered: 0,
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
      setStats({
        revenue:   orders.filter((o: any) => o.status === 'DELIVERED')
                         .reduce((s: number, o: any) => s + (o.total_amount || 0), 0),
        orders:    orders.length,
        products:  productsRes.data?.total || 0,
        users:     (usersRes.data || []).length,
        pending:   orders.filter((o: any) => o.status === 'PENDING').length,
        delivered: orders.filter((o: any) => o.status === 'DELIVERED').length,
      });
      setRecentOrders(orders.slice(0, 8));
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const fmt = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  const CARDS = [
    { label: 'Doanh thu', value: fmt(stats.revenue), icon: TrendingUp,  sub: `${stats.delivered} đơn đã giao`, iconBg: 'bg-emerald-50 text-emerald-600' },
    { label: 'Đơn hàng',  value: stats.orders,       icon: ShoppingBag, sub: `${stats.pending} đang chờ`,      iconBg: 'bg-blue-50 text-blue-600'    },
    { label: 'Sản phẩm',  value: stats.products,     icon: Package,     sub: 'Đang bán',                        iconBg: 'bg-indigo-50 text-indigo-600' },
    { label: 'Thành viên',value: stats.users,         icon: Users,       sub: 'Tổng người dùng',                 iconBg: 'bg-amber-50 text-amber-600'  },
  ];

  return (
    <div className="space-y-6">

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {CARDS.map(card => (
          <div key={card.label}
            className="bg-white rounded-2xl border border-slate-200 p-5
              hover:shadow-md hover:shadow-blue-50 transition-shadow">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-4 ${card.iconBg}`}>
              <card.icon className="w-4 h-4" />
            </div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-1">
              {card.label}
            </p>
            {loading
              ? <div className="h-7 bg-slate-100 rounded animate-pulse w-3/4" />
              : <p className="text-[22px] font-bold text-slate-800 leading-none">{card.value}</p>
            }
            <p className="text-[11px] text-slate-400 mt-2">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Auto Confirm Payments */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6">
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

      {/* Recent orders */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-[14px] font-bold text-slate-800">Đơn hàng gần đây</h2>
          <Link to="/admin/orders"
            className="flex items-center gap-1 text-[12px] font-semibold text-blue-600 hover:text-blue-700">
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1,2,3,4].map(i => <div key={i} className="h-12 bg-slate-100 rounded-xl" />)}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentOrders.length === 0
              ? <p className="text-center text-slate-400 py-12 text-sm">Chưa có đơn hàng nào</p>
              : recentOrders.map(order => (
                <div key={order._id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-50 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-400
                    flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
                    {(order.user?.name || order.user?.email)?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-slate-800 truncate">
                      {order.user?.name || order.user?.email}
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">#{order._id?.slice(-8)}</p>
                  </div>
                  <p className="text-[13px] font-bold text-blue-600 flex-shrink-0">
                    {fmt(order.total_amount)}
                  </p>
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex-shrink-0
                    ${STATUS_COLORS[order.status] || 'bg-slate-100 text-slate-500'}`}>
                    {STATUS_LABELS[order.status] || order.status}
                  </span>
                  <p className="text-[11px] text-slate-400 flex-shrink-0">
                    {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
              ))
            }
          </div>
        )}
      </div>
    </div>
  );
}