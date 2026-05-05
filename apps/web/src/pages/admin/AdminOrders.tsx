import { useEffect, useState } from 'react';
import { ShoppingBag, ChevronDown } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';

const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
  PENDING:    { label: 'Chờ xử lý',  color: 'bg-yellow-100 text-yellow-700', dot: 'bg-yellow-400' },
  PROCESSING: { label: 'Đang xử lý', color: 'bg-blue-100 text-blue-700',    dot: 'bg-blue-400' },
  SHIPPED:    { label: 'Đang giao',  color: 'bg-indigo-100 text-indigo-700', dot: 'bg-indigo-400' },
  DELIVERED:  { label: 'Đã giao',   color: 'bg-green-100 text-green-700',   dot: 'bg-green-500' },
  CANCELLED:  { label: 'Đã hủy',    color: 'bg-red-100 text-red-700',       dot: 'bg-red-400' },
};

const NEXT_STATUS: Record<string, string[]> = {
  PENDING:    ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED:    ['DELIVERED'],
  DELIVERED:  [],
  CANCELLED:  [],
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, [filterStatus]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = filterStatus ? { status: filterStatus } : {};
      const res = await api.get('/orders', { params });
      setOrders(res.data);
    } catch {
      toast.error('Không thể tải đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success(`Cập nhật trạng thái thành công: ${STATUS_CONFIG[status]?.label}`);
      fetchOrders();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Không thể cập nhật trạng thái');
    }
  };

  const formatPrice = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  const filteredOrders = orders;

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <h1 className="text-2xl font-bold">Quản lý đơn hàng</h1>
        {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-2xl" />)}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-blue-600" />
          Quản lý đơn hàng
        </h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
            {filteredOrders.length} đơn
          </span>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_CONFIG).map(([v, c]) => (
              <option key={v} value={v}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border p-12 text-center text-gray-400">
            Không có đơn hàng nào
          </div>
        ) : (
          filteredOrders.map(order => {
            const sc = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING;
            const isExpanded = expandedId === order._id;
            const nextOptions = NEXT_STATUS[order.status] || [];

            return (
              <div key={order._id} className="bg-white rounded-2xl border hover:shadow-md transition overflow-hidden">
                {/* Order Header */}
                <div
                  className="flex items-center gap-4 p-5 cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : order._id)}
                >
                  <div>
                    <p className="font-mono text-xs text-gray-400">#{order._id?.slice(-8)}</p>
                    <p className="font-semibold text-gray-900 text-sm mt-0.5">
                      {order.user?.name || order.user?.email}
                    </p>
                    <p className="text-xs text-gray-500">{order.shipping_phone}</p>
                  </div>

                  <div className="flex-1">
                    <p className="text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                    </p>
                    <p className="font-bold text-blue-600 text-sm mt-0.5">{formatPrice(order.total_amount)}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {/* Payment status */}
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                      order.payment_status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {order.payment_status === 'PAID' ? '✓ Đã TT' : '⏳ Chưa TT'}
                    </span>

                    {/* Order status badge */}
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${sc.color}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                      {sc.label}
                    </span>

                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </div>

                {/* Expanded Detail */}
                {isExpanded && (
                  <div className="border-t bg-gray-50 p-5 space-y-4">
                    {/* Products */}
                    <div>
                      <p className="text-xs font-bold text-gray-500 uppercase mb-2">Sản phẩm đã đặt</p>
                      <div className="space-y-2">
                        {order.items?.map((item: any) => (
                          <div key={item._id} className="flex items-center gap-3">
                            {item.product?.image_url && (
                              <img src={item.product.image_url} className="w-10 h-10 rounded-lg object-cover bg-white" alt="" />
                            )}
                            <div className="flex-1 text-sm">
                              <span className="font-medium text-gray-900">{item.product?.name || 'Sản phẩm đã bị xóa'}</span>
                            </div>
                            <span className="text-sm text-gray-600 shrink-0">×{item.quantity}</span>
                            <span className="text-sm font-semibold text-gray-900 shrink-0">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping info */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs font-bold text-gray-500 uppercase mb-1">Giao đến</p>
                        <p className="font-medium text-gray-900">{order.shipping_name}</p>
                        <p className="text-gray-600">{order.shipping_address}</p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-500 uppercase mb-1">Thanh toán</p>
                        <p className="font-medium text-gray-900">{order.payment_method}</p>
                        <p className="text-gray-600">{order.shipping_fee === 0 ? 'Miễn phí vận chuyển' : `Ship: ${formatPrice(order.shipping_fee)}`}</p>
                      </div>
                    </div>

                    {/* Status update */}
                    {nextOptions.length > 0 && (
                      <div className="flex items-center gap-3 pt-2">
                        <span className="text-sm font-medium text-gray-700">Cập nhật trạng thái:</span>
                        <div className="flex gap-2">
                          {nextOptions.map(next => (
                            <button
                              key={next}
                              onClick={() => updateStatus(order._id, next)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                                next === 'CANCELLED'
                                  ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                  : 'bg-blue-600 text-white hover:bg-blue-700'
                              }`}
                            >
                              → {STATUS_CONFIG[next]?.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
