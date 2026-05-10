import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { User as UserIcon, Package, LogOut, ChevronRight, MapPin, Phone, Mail, Clock, CreditCard, ExternalLink, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';
import { toast } from '../store/useToastStore';
import { fadeInUp, staggerContainer, staggerItem } from '../lib/animations';

const STATUS_CFG: Record<string, { label: string; cls: string; bg: string }> = {
  PENDING:    { label: 'Chờ xử lý',  cls: 'text-amber-600', bg: 'bg-amber-50'   },
  PROCESSING: { label: 'Đang xử lý', cls: 'text-blue-600',  bg: 'bg-blue-50'    },
  SHIPPED:    { label: 'Đang giao',  cls: 'text-indigo-600', bg: 'bg-indigo-50'  },
  DELIVERED:  { label: 'Đã giao',    cls: 'text-emerald-700', bg: 'bg-emerald-50'},
  CANCELLED:  { label: 'Đã hủy',     cls: 'text-red-500',    bg: 'bg-red-50'     },
};

export default function Profile() {
  const { user, logout } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpanded] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/my-orders');
      setOrders(res.data);
    } catch {
      toast.error('Không thể tải lịch sử đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  const fmt = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  if (loading) return (
    <div className="animate-pulse space-y-8">
      <div className="h-48 bg-slate-50 rounded-3xl border" />
      <div className="space-y-4">
        {[1, 2].map(i => <div key={i} className="h-20 bg-slate-50 rounded-2xl border" />)}

      </div>
    </div>
  );

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="max-w-5xl mx-auto space-y-10"
    >
      {/* Header / User Card */}
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 rounded-3xl p-8 sm:p-10 shadow-xl shadow-slate-200">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px]" />
        <motion.div animate={{ x: [0, 20, 0], y: [0, -10, 0] }} transition={{ duration: 10, repeat: Infinity }} className="absolute -top-10 -right-10 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
          <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-br from-brand-500 to-indigo-600 rounded-full p-1 shadow-lg shadow-brand-500/30">
            <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center border-4 border-slate-900 overflow-hidden">
              <UserIcon className="w-10 h-10 text-white" />
            </div>
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-1">{user?.name}</h1>
              <p className="text-slate-400 font-medium flex items-center justify-center md:justify-start gap-2">
                <Mail className="w-4 h-4" /> {user?.email}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <span className="bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-1.5 rounded-full text-xs font-bold text-cyan-400">
                ⭐ {user?.role === 'ADMIN' ? 'Administrator' : 'Premium Member'}
              </span>
              <span className="bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-1.5 rounded-full text-xs font-bold text-slate-300">
                📦 {orders.length} đơn hàng
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => navigate('/change-password')}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl text-white font-bold text-sm transition-all"
            >
              <Lock className="w-4.5 h-4.5" />
              Đổi mật khẩu
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-2xl text-red-400 font-bold text-sm transition-all"
            >
              <LogOut className="w-4.5 h-4.5" />
              Đăng xuất
            </button>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
            <Package className="w-5 h-5 text-brand-600" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">Lịch Sử Đơn Hàng</h2>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-slate-100">
            <Package className="w-16 h-16 text-slate-100 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">Bạn chưa có đơn hàng nào</p>
            <Link to="/products" className="text-brand-600 font-bold text-sm hover:underline mt-4 inline-block">Mua sắm ngay →</Link>
          </div>
        ) : (
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
            {orders.map((order: any) => {
              const cfg = STATUS_CFG[order.status] || STATUS_CFG.PENDING;
              const isExp = expandedId === order._id;
              
              return (
                <motion.div
                  key={order._id}
                  variants={staggerItem}
                  className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:border-brand-200 hover:shadow-lg hover:shadow-slate-100 transition-all duration-300"
                >
                  <div
                    className="flex flex-col sm:flex-row sm:items-center gap-4 px-6 py-5 cursor-pointer"
                    onClick={() => setExpanded(isExp ? null : order._id)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-slate-400 font-mono tracking-widest">#{order._id.slice(-8).toUpperCase()}</span>
                        <span className={`${cfg.bg} ${cfg.cls} text-[10px] font-bold px-2 py-0.5 rounded-md`}>
                          {cfg.label}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-800 line-clamp-1">
                        {order.items?.map((i: any) => i.product?.name).join(', ')}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-brand-600">{fmt(order.total_amount)}</p>
                        <p className="text-[10px] font-medium text-slate-400 flex items-center justify-end gap-1">
                          <Clock className="w-3 h-3" /> {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                        </p>
                      </div>

                      <div className={`p-2 rounded-lg transition-transform ${isExp ? 'rotate-180 bg-brand-50 text-brand-500' : 'bg-slate-50 text-slate-300'}`}>
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isExp && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-slate-50 bg-slate-50/50"
                      >
                        <div className="p-6 space-y-6">
                          {/* Items */}
                          <div className="space-y-3">
                            {order.items?.map((item: any) => (
                              <div key={item._id} className="flex items-center gap-4">
                                <img src={item.product?.image_url} alt="" className="w-12 h-12 rounded-lg object-cover bg-white border border-slate-100" />
                                <div className="flex-1">
                                  <p className="text-sm font-bold text-slate-800 line-clamp-1">{item.product?.name}</p>
                                  <p className="text-xs text-slate-400">Số lượng: {item.quantity} · {fmt(item.price)}</p>
                                </div>
                                <p className="text-sm font-bold text-slate-700">{fmt(item.price * item.quantity)}</p>
                              </div>
                            ))}
                          </div>

                          {/* Details Grid */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 space-y-3">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">📦 Giao hàng</p>
                              <div className="space-y-2">
                                <p className="text-sm font-bold text-slate-800 flex items-center gap-2"><UserIcon className="w-4 h-4 text-brand-500" /> {order.shipping_name}</p>
                                <p className="text-sm text-slate-500 flex items-center gap-2"><Phone className="w-4 h-4 text-brand-500" /> {order.shipping_phone}</p>
                                <p className="text-sm text-slate-500 flex items-start gap-2"><MapPin className="w-4 h-4 text-brand-500 mt-0.5" /> {order.shipping_address}</p>
                              </div>
                            </div>

                            <div className="bg-white p-4 rounded-2xl border border-slate-100 space-y-3">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">💳 Thanh toán</p>
                              <div className="space-y-2">
                                <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                  <CreditCard className="w-4 h-4 text-brand-500" />
                                  {order.payment_method === 'PAYOS' ? '🏦 PayOS - Chuyển khoản' : '💵 COD - Nhận hàng'}
                                </p>
                                <p className="text-sm flex items-center gap-2">
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${order.payment_status === 'PAID' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                    {order.payment_status === 'PAID' ? '✓ Đã thanh toán' : '⏳ Chưa thanh toán'}
                                  </span>
                                </p>
                                {order.payment_method === 'PAYOS' && order.payment_status === 'UNPAID' && order.checkout_url && (
                                  <a
                                    href={order.checkout_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-2 text-xs font-bold text-brand-600 hover:text-brand-700 underline"
                                  >
                                    Thanh toán ngay <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
