import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useForm } from 'react-hook-form';
import { 
  CreditCard, MapPin, Phone, User, ShoppingBag, 
  ChevronRight, ArrowLeft, ShieldCheck, Truck, CheckCircle2 
} from 'lucide-react';
import api from '../api/axios';
import { useCartStore } from '../store/useCartStore';
import { toast } from '../store/useToastStore';
import { fadeInUp, staggerContainer, staggerItem } from '../lib/animations';

export default function Checkout() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const [cart, setCart] = useState<any>(null);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'PAYOS'>('COD');
  const { fetchCartCount } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/cart').then(res => {
      if (!res.data.items?.length) navigate('/cart');
      setCart(res.data);
    }).catch(() => navigate('/cart'));
  }, [navigate]);

  const onSubmit = async (data: any) => {
    try {
      const res = await api.post('/orders', {
        ...data,
        payment_method: paymentMethod,
      });

      await fetchCartCount();
      
      if (paymentMethod === 'PAYOS' && res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      } else {
        toast.success('Đặt hàng thành công! 🎉');
        navigate('/profile');
      }
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Có lỗi xảy ra khi đặt hàng');
    }
  };

  const formatPrice = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  if (!cart) return null;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="max-w-6xl mx-auto space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/cart')} className="p-2 hover:bg-slate-100 rounded-xl transition text-slate-400">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Thanh Toán</h1>
            <p className="text-slate-500 text-sm">Hoàn tất đơn hàng của bạn</p>
          </div>
        </div>

        {/* Steps info for desktop */}
        <div className="hidden sm:flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-400">
          <span className="flex items-center gap-2 text-brand-600">
            <CheckCircle2 className="w-4 h-4" /> Giỏ hàng
          </span>
          <ChevronRight className="w-4 h-4" />
          <span className="flex items-center gap-2 text-brand-600">
            <div className="w-4 h-4 rounded-full border-2 border-brand-600 flex items-center justify-center text-[10px]">2</div>
            Thanh toán
          </span>
          <ChevronRight className="w-4 h-4" />
          <span>Hoàn tất</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Info */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Info */}
          <section className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900 mb-6 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-brand-500" />
              Thông Tin Giao Hàng
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Họ tên người nhận</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300" />
                    <input
                      {...register('shipping_name', { required: true })}
                      placeholder="Nguyễn Văn A"
                      className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Số điện thoại</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300" />
                    <input
                      {...register('shipping_phone', { required: true })}
                      placeholder="0909xxxxxx"
                      className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Địa chỉ giao hàng</label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-300" />
                  <input
                    {...register('shipping_address', { required: true })}
                    placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành"
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Payment Methods */}
          <section className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg font-extrabold text-slate-900 mb-6 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-brand-500" />
              Phương Thức Thanh Toán
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${
                  paymentMethod === 'COD' 
                    ? 'border-brand-500 bg-brand-50/30' 
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${paymentMethod === 'COD' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Tiền mặt (COD)</p>
                  <p className="text-xs text-slate-500 mt-0.5">Thanh toán khi nhận hàng</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('PAYOS')}
                className={`flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${
                  paymentMethod === 'PAYOS' 
                    ? 'border-brand-500 bg-brand-50/30' 
                    : 'border-slate-100 bg-white hover:border-slate-200'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${paymentMethod === 'PAYOS' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">Chuyển khoản (PayOS)</p>
                  <p className="text-xs text-slate-500 mt-0.5">Quét mã QR qua ngân hàng</p>
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Right: Summary */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-lg font-extrabold text-slate-900 mb-6 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-500" />
              Đơn Hàng Của Bạn
            </h2>
            
            <div className="max-h-[300px] overflow-y-auto pr-2 space-y-4 mb-8 custom-scrollbar">
              {cart.items.map((item: any) => (
                <div key={item.product._id} className="flex gap-4">
                  <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-50 shrink-0 overflow-hidden">
                    <img src={item.product.image_url} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 line-clamp-1">{item.product.name}</p>
                    <p className="text-xs text-slate-400 mt-1">Số lượng: {item.quantity}</p>
                    <p className="text-sm font-bold text-brand-600 mt-1">{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-4 pt-6 border-t border-slate-50">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium">Tạm tính</span>
                <span className="text-slate-800 font-bold">{formatPrice(cart.total_amount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500 font-medium">Phí vận chuyển</span>
                <span className="text-emerald-600 font-bold">Miễn phí</span>
              </div>
              <div className="pt-4 flex justify-between">
                <span className="text-lg font-extrabold text-slate-900">Tổng cộng</span>
                <div className="text-right">
                  <p className="text-2xl font-extrabold text-brand-600">{formatPrice(cart.total_amount)}</p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-to-r from-brand-500 to-brand-700 text-white py-4 rounded-2xl font-bold text-sm hover:opacity-90 transition mt-8 flex items-center justify-center gap-2 shadow-lg shadow-brand-200 disabled:opacity-60"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {paymentMethod === 'PAYOS' ? 'Thanh toán với PayOS' : 'Đặt hàng (COD)'}
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="mt-6 flex items-center justify-center gap-3 text-slate-400">
              <ShieldCheck className="w-5 h-5" />
              <p className="text-[11px] font-medium">Cam kết bảo mật & Hàng chính hãng</p>
            </div>
          </section>
        </div>
      </form>
    </motion.div>
  );
}
