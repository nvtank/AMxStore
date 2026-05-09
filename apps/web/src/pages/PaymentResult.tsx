import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader2, ShoppingBag, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { toast } from '../store/useToastStore';

type PaymentStatus = 'loading' | 'success' | 'cancelled' | 'error';

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<PaymentStatus>('loading');
  const [orderCode, setOrderCode] = useState<string>('');

  useEffect(() => {
    const code = searchParams.get('code');
    const cancel = searchParams.get('cancel');
    const paymentStatus = searchParams.get('status');
    const oc = searchParams.get('orderCode');

    setOrderCode(oc || '');

    if (paymentStatus === 'PAID' && code === '00') {
      // Thanh toán thành công - verify với server
      verifyPayment(Number(oc));
    } else if (cancel === 'true' || paymentStatus === 'CANCELLED') {
      setStatus('cancelled');
    } else {
      setStatus('error');
    }
  }, [searchParams]);

  const verifyPayment = async (orderCode: number) => {
    try {
      const res = await api.post('/payment/verify', { orderCode });
      if (res.data.success && res.data.status === 'PAID') {
        setStatus('success');
        toast.success('🎉 Thanh toán thành công!');
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="bg-white rounded-3xl shadow-sm border p-10 max-w-md w-full text-center">
        {status === 'loading' && (
          <>
            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Đang xác thực...</h2>
            <p className="text-gray-500">Vui lòng đợi trong giây lát</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán thành công! 🎉</h2>
            <p className="text-gray-500 mb-2">
              Đơn hàng <span className="font-semibold text-gray-700">#{orderCode}</span> đã được thanh toán
            </p>
            <p className="text-sm text-gray-400 mb-8">
              Chúng tôi sẽ xử lý và giao hàng trong thời gian sớm nhất
            </p>
            <div className="flex flex-col gap-3">
              <Link
                to="/profile"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
              >
                Xem đơn hàng <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className="w-full border border-gray-200 text-gray-700 py-3 rounded-xl font-medium text-sm hover:bg-gray-50 transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Tiếp tục mua sắm
              </Link>
            </div>
          </>
        )}

        {status === 'cancelled' && (
          <>
            <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-amber-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Thanh toán bị hủy</h2>
            <p className="text-gray-500 mb-8">
              Bạn đã hủy thanh toán. Đơn hàng vẫn được tạo và bạn có thể thanh toán lại.
            </p>
            <div className="flex flex-col gap-3">
              <Link
                to="/profile"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
              >
                Xem đơn hàng <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className="w-full border border-gray-200 text-gray-700 py-3 rounded-xl font-medium text-sm hover:bg-gray-50 transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Tiếp tục mua sắm
              </Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-10 h-10 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Có lỗi xảy ra</h2>
            <p className="text-gray-500 mb-8">
              Không thể xác thực thanh toán. Vui lòng kiểm tra lại đơn hàng.
            </p>
            <div className="flex flex-col gap-3">
              <Link
                to="/profile"
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
              >
                Xem đơn hàng <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/products"
                className="w-full border border-gray-200 text-gray-700 py-3 rounded-xl font-medium text-sm hover:bg-gray-50 transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Về trang sản phẩm
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
