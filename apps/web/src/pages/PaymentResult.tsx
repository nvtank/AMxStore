import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle, AlertCircle, ShoppingBag, ArrowRight, PackageCheck, ReceiptText } from 'lucide-react';
import api from '../api/axios';
import { toast } from '../store/useToastStore';
import { fadeInUp } from '../lib/animations';

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'success' | 'cancelled' | 'error' | 'loading'>('loading');
  const navigate = useNavigate();

  const code = searchParams.get('code');
  const orderCode = searchParams.get('orderCode');
  const isCancelled = searchParams.get('cancel') === 'true';

  useEffect(() => {
    if (isCancelled) {
      setStatus('cancelled');
      return;
    }

    if (code === '00' && orderCode) {
      // Verify with backend
      api.post('/payment/verify', { orderCode })
        .then(() => setStatus('success'))
        .catch(() => setStatus('error'));
    } else {
      setStatus('error');
    }
  }, [code, orderCode, isCancelled]);

  const config = {
    success: {
      icon: CheckCircle2,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50',
      border: 'border-emerald-100',
      title: 'Thanh Toán Thành Công!',
      desc: 'Cảm ơn bạn đã tin tưởng AMxStore. Đơn hàng của bạn đang được xử lý và sẽ sớm được giao đến bạn.',
    },
    cancelled: {
      icon: XCircle,
      color: 'text-amber-500',
      bg: 'bg-amber-50',
      border: 'border-amber-100',
      title: 'Đã Hủy Thanh Toán',
      desc: 'Giao dịch đã bị hủy. Đừng lo lắng, bạn vẫn có thể thực hiện lại thanh toán trong phần lịch sử đơn hàng.',
    },
    error: {
      icon: AlertCircle,
      color: 'text-red-500',
      bg: 'bg-red-50',
      border: 'border-red-100',
      title: 'Thanh Toán Thất Bại',
      desc: 'Đã có lỗi xảy ra trong quá trình xử lý giao dịch. Vui lòng kiểm tra lại hoặc liên hệ với chúng tôi để được hỗ trợ.',
    },
    loading: {
      icon: ShoppingBag,
      color: 'text-brand-500',
      bg: 'bg-brand-50',
      border: 'border-brand-100',
      title: 'Đang Xác Thực...',
      desc: 'Vui lòng chờ trong giây lát trong khi chúng tôi xác nhận giao dịch của bạn.',
    }
  };

  const current = config[status];

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className={`max-w-xl w-full bg-white rounded-3xl border ${current.border} p-8 sm:p-12 text-center shadow-xl shadow-slate-100 relative overflow-hidden`}
      >
        {/* Background Decorative */}
        <div className={`absolute -top-10 -right-10 w-40 h-40 ${current.bg} rounded-full blur-3xl opacity-50`} />
        
        <div className={`w-20 h-20 ${current.bg} rounded-full flex items-center justify-center mx-auto mb-8 relative z-10`}>
          <current.icon className={`w-10 h-10 ${current.color} ${status === 'loading' ? 'animate-bounce' : ''}`} />
        </div>

        <h1 className={`text-2xl sm:text-3xl font-extrabold text-slate-900 mb-4 relative z-10`}>
          {current.title}
        </h1>
        <p className="text-slate-500 leading-relaxed mb-10 relative z-10">
          {current.desc}
        </p>

        {orderCode && (
          <div className="bg-slate-50 rounded-2xl p-4 mb-10 flex items-center justify-between gap-4 border border-slate-100 relative z-10">
            <div className="flex items-center gap-2 text-slate-400">
              <ReceiptText className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Mã đơn hàng</span>
            </div>
            <span className="text-sm font-extrabold text-slate-700 font-mono">#{orderCode}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
          {status === 'success' ? (
            <Link
              to="/profile"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-600 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-brand-700 transition shadow-lg shadow-brand-100"
            >
              <PackageCheck className="w-4.5 h-4.5" />
              Xem đơn hàng
            </Link>
          ) : status !== 'loading' ? (
            <Link
              to="/cart"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-brand-600 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-brand-700 transition shadow-lg shadow-brand-100"
            >
              Quay lại giỏ hàng
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : null}
          
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-slate-500 font-bold text-sm hover:text-brand-600 transition py-4 px-8"
          >
            Về trang chủ
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
