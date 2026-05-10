import { useEffect, useState } from 'react';
import { ShoppingBag, ChevronDown } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  PENDING:    { label: 'Chờ xử lý',  cls: 'bg-amber-50 text-amber-600'   },
  PROCESSING: { label: 'Đang xử lý', cls: 'bg-blue-50 text-blue-600'     },
  SHIPPED:    { label: 'Đang giao',  cls: 'bg-indigo-50 text-indigo-600'  },
  DELIVERED:  { label: 'Giao hàng thành công',    cls: 'bg-emerald-50 text-emerald-700'},
  CANCELLED:  { label: 'Đã hủy',     cls: 'bg-red-50 text-red-500'       },
};

const NEXT_STATUS: Record<string, string[]> = {
  PENDING:    ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['DELIVERED', 'CANCELLED'],
  SHIPPED:    ['DELIVERED'],
  DELIVERED:  [],
  CANCELLED:  [],
};

const fmt = (p: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

export default function AdminOrders() {
  const [orders, setOrders]       = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState('PENDING');
  const [expandedId, setExpanded] = useState<string | null>(null);

  useEffect(() => { fetchOrders(); }, [filter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const res = await api.get('/orders', { params });
      setOrders(res.data);
    } catch { toast.error('Không thể tải đơn hàng'); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success(`Đã cập nhật: ${STATUS_CFG[status]?.label}`);
      fetchOrders();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Không thể cập nhật');
    }
  };

  if (loading) return (
    <div className="space-y-3 animate-pulse">
      {[1,2,3].map(i => <div key={i} className="h-16 bg-white rounded-2xl border border-slate-200" />)}
    </div>
  );

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShoppingBag className="w-5 h-5 text-blue-600" />
          <h1 className="text-[15px] font-bold text-slate-800">Đơn hàng</h1>
          <span className="ml-1 px-2.5 py-0.5 bg-slate-100 text-slate-500 rounded-full text-[11px] font-semibold">
            {orders.length}
          </span>
        </div>
      </div>

      {/* Status Tabs */}
      <div className="flex bg-white rounded-2xl p-1.5 border border-slate-200 shadow-sm">
        {[
          { id: 'PENDING', label: 'Chờ xử lý', icon: '⏳' },
          { id: 'PROCESSING', label: 'Đang xử lý', icon: '📦' },
          { id: 'DELIVERED', label: 'Đã giao', icon: '✅' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id === 'ALL' ? '' : tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-semibold transition-all
              ${(filter === tab.id || (tab.id === 'ALL' && filter === ''))
                ? 'bg-blue-600 text-white shadow-md shadow-blue-100'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}
          >
            <span className="text-sm">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-2">
        {orders.filter(o => {
          if (filter === 'PENDING') return o.status === 'PENDING';
          if (filter === 'PROCESSING') return o.status === 'PROCESSING' || o.status === 'SHIPPED';
          if (filter === 'DELIVERED') return o.status === 'DELIVERED';
          return true;
        }).length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 py-16 text-center text-slate-400 text-sm">
            Không có đơn hàng nào
          </div>
        ) : orders.filter(o => {
          if (filter === 'PENDING') return o.status === 'PENDING';
          if (filter === 'PROCESSING') return o.status === 'PROCESSING' || o.status === 'SHIPPED';
          if (filter === 'DELIVERED') return o.status === 'DELIVERED';
          return true;
        }).map(order => {
          const sc      = STATUS_CFG[order.status] || STATUS_CFG.PENDING;
          const isExp   = expandedId === order._id;
          const nexts   = NEXT_STATUS[order.status] || [];

          return (
            <div key={order._id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden
                hover:border-slate-300 hover:shadow-sm transition-all">

              {/* Row */}
              <div
                className="flex items-center gap-4 px-5 py-4 cursor-pointer"
                onClick={() => setExpanded(isExp ? null : order._id)}
              >
                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-indigo-400
                  flex items-center justify-center text-white text-[12px] font-bold flex-shrink-0">
                  {(order.user?.name || order.user?.email)?.[0]?.toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-slate-800 truncate">
                    {order.user?.name || order.user?.email}
                  </p>
                  <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                    #{order._id?.slice(-8)} · {order.shipping_phone}
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="text-[13px] font-bold text-blue-600">{fmt(order.total_amount)}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex-shrink-0
                  ${order.payment_status === 'PAID'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-600'}`}>
                  {order.payment_status === 'PAID' ? '✓ Đã TT' : '⏳ Chưa TT'}
                </span>

                <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold flex-shrink-0 ${sc.cls}`}>
                  {sc.label}
                </span>

                <ChevronDown className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-200
                  ${isExp ? 'rotate-180' : ''}`} />
              </div>

              {/* Expanded */}
              {isExp && (
                <div className="border-t border-slate-100 bg-slate-50 px-5 py-4 space-y-4">

                  {/* Items */}
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Sản phẩm đã đặt
                    </p>
                    <div className="space-y-2">
                      {order.items?.map((item: any) => (
                        <div key={item._id} className="flex items-center gap-3">
                          {item.product?.image_url
                            ? <img src={item.product.image_url}
                                className="w-9 h-9 rounded-lg object-cover bg-white border border-slate-200" alt="" />
                            : <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center
                                text-[11px] font-bold text-blue-600">
                                {(item.product?.name || '?')[0]}
                              </div>
                          }
                          <span className="flex-1 text-[13px] font-medium text-slate-700">
                            {item.product?.name || 'Sản phẩm đã bị xóa'}
                          </span>
                          <span className="text-[12px] text-slate-400">×{item.quantity}</span>
                          <span className="text-[13px] font-semibold text-slate-800 min-w-[90px] text-right">
                            {fmt(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping & Payment */}
                  <div className="grid grid-cols-2 gap-4 text-[13px]">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Giao đến</p>
                      <p className="font-semibold text-slate-800">{order.shipping_name}</p>
                      <p className="text-slate-500 text-[12px]">{order.shipping_address}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Thanh toán</p>
                      <p className="font-semibold text-slate-800">
                        {order.payment_method === 'PAYOS' ? '🏦 PayOS' : '💵 COD'}
                      </p>
                      <p className="text-slate-500 text-[12px]">
                        {order.shipping_fee === 0 ? 'Miễn phí vận chuyển' : `Ship: ${fmt(order.shipping_fee)}`}
                      </p>
                    </div>
                  </div>

                  {/* Status buttons */}
                  {nexts.length > 0 && (
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[12px] font-medium text-slate-500">Cập nhật:</span>
                      {nexts.map(next => (
                        <button
                          key={next}
                          onClick={() => updateStatus(order._id, next)}
                          className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors
                            ${next === 'CANCELLED'
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm shadow-blue-200'}`}
                        >
                          → {STATUS_CFG[next]?.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}