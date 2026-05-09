import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, ShoppingBag, ArrowRight, Minus, Plus, CreditCard, ShieldCheck } from 'lucide-react';
import api from '../api/axios';
import { useCartStore } from '../store/useCartStore';
import { toast } from '../store/useToastStore';
import { fadeInUp, staggerContainer, staggerItem } from '../lib/animations';

export default function Cart() {
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { fetchCartCount } = useCartStore();
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await api.get('/cart');
      setCart(res.data);
    } catch {
      toast.error('Không thể tải giỏ hàng');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) return;
    try {
      await api.put('/cart/update', { productId, quantity });
      fetchCart();
    } catch {
      toast.error('Không thể cập nhật số lượng');
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await api.delete(`/cart/remove/${productId}`);
      toast.success('Đã xóa sản phẩm khỏi giỏ hàng');
      fetchCart();
      fetchCartCount();
    } catch {
      toast.error('Không thể xóa sản phẩm');
    }
  };

  const formatPrice = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  if (loading) return (
    <div className="animate-pulse space-y-6">
      <div className="h-10 bg-slate-100 rounded-xl w-1/4" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {[1, 2].map(i => <div key={i} className="h-32 bg-slate-50 rounded-2xl border" />)}
        </div>
        <div className="h-64 bg-slate-50 rounded-2xl border" />
      </div>
    </div>
  );

  const items = cart?.items || [];
  const isEmpty = items.length === 0;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="space-y-8"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
          <ShoppingBag className="w-5 h-5 text-brand-600" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Giỏ Hàng Của Bạn</h1>
        <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2.5 py-1 rounded-full">
          {items.length} sản phẩm
        </span>
      </div>

      {isEmpty ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm"
        >
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-10 h-10 text-slate-300" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Giỏ hàng đang trống</h2>
          <p className="text-slate-400 mb-8">Hãy khám phá các sản phẩm tuyệt vời của chúng tôi nhé!</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-brand-600 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-brand-700 transition shadow-lg shadow-brand-100"
          >
            Tiếp tục mua sắm
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* List Items */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="popLayout">
              <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-4">
                {items.map((item: any) => (
                  <motion.div
                    key={item.product._id}
                    variants={staggerItem}
                    layout
                    className="group bg-white p-4 sm:p-6 rounded-2xl border border-slate-100 hover:border-brand-200 transition-all duration-300 flex flex-col sm:flex-row gap-4 sm:items-center relative overflow-hidden"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-brand-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <Link to={`/products/${item.product._id}`} className="shrink-0 w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-slate-50 border border-slate-50 overflow-hidden">
                      <img
                        src={item.product.image_url || 'https://placehold.co/400x400?text=Vợt'}
                        alt={item.product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <p className="text-[10px] font-bold text-brand-500 uppercase tracking-widest mb-1">
                            {item.product.brand || 'Premium'}
                          </p>
                          <Link to={`/products/${item.product._id}`} className="text-sm sm:text-base font-bold text-slate-800 hover:text-brand-600 transition-colors line-clamp-1">
                            {item.product.name}
                          </Link>
                        </div>
                        <button
                          onClick={() => removeItem(item.product._id)}
                          className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                          <button
                            onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                            className="p-2 hover:bg-slate-100 transition text-slate-500"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-10 text-center text-xs font-bold text-slate-700">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                            className="p-2 hover:bg-slate-100 transition text-slate-500"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900">{formatPrice(item.price * item.quantity)}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{formatPrice(item.price)} / sản phẩm</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Summary */}
          <motion.div
            variants={fadeInUp}
            className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm shadow-slate-100/50 lg:sticky lg:top-24"
          >
            <h3 className="text-lg font-extrabold text-slate-900 mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-brand-500" />
              Tổng Thanh Toán
            </h3>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium">Tạm tính ({items.length} sản phẩm)</span>
                <span className="text-slate-800 font-bold">{formatPrice(cart.total_amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium">Phí vận chuyển</span>
                <span className="text-emerald-600 font-bold">Miễn phí</span>
              </div>
              <div className="border-t border-slate-50 pt-4 flex justify-between">
                <span className="text-base font-bold text-slate-900">Tổng cộng</span>
                <div className="text-right">
                  <p className="text-xl font-extrabold text-brand-600">{formatPrice(cart.total_amount)}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Đã bao gồm VAT</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-gradient-to-r from-brand-500 to-brand-700 text-white py-4 rounded-2xl font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-lg shadow-brand-200"
            >
              Tiến hành đặt hàng
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="mt-6 pt-6 border-t border-slate-50">
              <div className="flex items-center gap-3 text-slate-400">
                <ShieldCheck className="w-5 h-5 shrink-0" />
                <p className="text-[11px] font-medium leading-relaxed">
                  Bảo mật thông tin thanh toán 100%. Dịch vụ hỗ trợ khách hàng 24/7.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
