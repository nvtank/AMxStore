import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import api from '../api/axios';
import { MapPin, CreditCard, CheckCircle, Package, ArrowRight, ChevronLeft, Wallet } from 'lucide-react';
import { toast } from '../store/useToastStore';

const STEPS = [
  { label: 'Địa chỉ', icon: MapPin },
  { label: 'Thanh toán', icon: CreditCard },
  { label: 'Xác nhận', icon: CheckCircle },
];

const PAYMENT_METHODS = [
  { value: 'COD', label: '💵 COD - Tiền mặt', desc: 'Trả tiền khi nhận hàng', disabled: false },
  { value: 'PAYOS', label: '🏦 PayOS - Chuyển khoản', desc: 'Thanh toán qua QR / Ngân hàng', disabled: false },
];

export default function Checkout() {
  const { user } = useAuthStore();
  const { fetchCartCount } = useCartStore();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    shipping_name: user?.name || '',
    shipping_phone: user?.phone || '',
    shipping_address: user?.shipping_address || '',
    payment_method: 'COD',
    note: '',
  });

  const handleChange = (field: string, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const handleNext = () => {
    if (step === 0) {
      if (!form.shipping_name || !form.shipping_phone || !form.shipping_address) {
        toast.error('Vui lòng điền đầy đủ thông tin giao hàng');
        return;
      }
    }
    setStep(s => s + 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await api.post('/orders', form);
      await fetchCartCount();

      // Nếu là PayOS, redirect tới trang thanh toán
      if (form.payment_method === 'PAYOS' && res.data.checkoutUrl) {
        toast.success('🔄 Đang chuyển đến trang thanh toán...');
        window.location.href = res.data.checkoutUrl;
        return;
      }

      // COD: điều hướng bình thường
      toast.success('🎉 Đặt hàng thành công! Chúng tôi sẽ liên hệ sớm.');
      navigate('/profile');
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Có lỗi xảy ra khi đặt hàng');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition bg-gray-50 focus:bg-white";
  const labelClass = "block text-sm font-semibold text-gray-700 mb-1.5";

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">Đặt hàng</h1>

      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-8">
        {STEPS.map(({ label, icon: Icon }, i) => (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                  i < step
                    ? 'bg-green-500 text-white'
                    : i === step
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {i < step ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
              </div>
              <span className={`text-xs font-medium mt-1.5 ${i === step ? 'text-blue-600' : i < step ? 'text-green-600' : 'text-gray-400'}`}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`w-16 sm:w-24 h-0.5 mx-2 mb-4 transition-colors ${i < step ? 'bg-green-400' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
        <div className="p-8">
          {/* Step 0: Địa chỉ */}
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" /> Thông tin giao hàng
              </h2>
              <div>
                <label className={labelClass}>Họ tên người nhận *</label>
                <input
                  value={form.shipping_name}
                  onChange={(e) => handleChange('shipping_name', e.target.value)}
                  className={inputClass}
                  placeholder="Nguyễn Văn A"
                />
              </div>
              <div>
                <label className={labelClass}>Số điện thoại *</label>
                <input
                  value={form.shipping_phone}
                  onChange={(e) => handleChange('shipping_phone', e.target.value)}
                  className={inputClass}
                  placeholder="0912 345 678"
                  type="tel"
                />
              </div>
              <div>
                <label className={labelClass}>Địa chỉ giao hàng *</label>
                <textarea
                  value={form.shipping_address}
                  onChange={(e) => handleChange('shipping_address', e.target.value)}
                  className={`${inputClass} resize-none`}
                  rows={3}
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                />
              </div>
              <div>
                <label className={labelClass}>Ghi chú (tùy chọn)</label>
                <input
                  value={form.note}
                  onChange={(e) => handleChange('note', e.target.value)}
                  className={inputClass}
                  placeholder="Ghi chú cho người giao hàng..."
                />
              </div>
              <button
                onClick={handleNext}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-xl font-bold hover:opacity-90 transition mt-2 flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
              >
                Tiếp tục <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Step 1: Thanh toán */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-blue-600" /> Phương thức thanh toán
              </h2>
              {PAYMENT_METHODS.map(m => (
                <label
                  key={m.value}
                  className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition ${
                    form.payment_method === m.value ? 'border-blue-500 bg-blue-50' : 'border-gray-100 hover:border-gray-200 bg-gray-50'
                  } ${m.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={m.value}
                    checked={form.payment_method === m.value}
                    onChange={() => !m.disabled && handleChange('payment_method', m.value)}
                    disabled={m.disabled}
                    className="w-4 h-4 text-blue-600"
                  />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{m.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{m.desc}</p>
                  </div>
                  {m.value === 'PAYOS' && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold flex items-center gap-1">
                      <Wallet className="w-3 h-3" /> Online
                    </span>
                  )}
                  {m.disabled && (
                    <span className="text-xs bg-gray-200 text-gray-500 px-2 py-1 rounded-full font-medium">Sắp ra mắt</span>
                  )}
                </label>
              ))}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setStep(0)}
                  className="flex items-center gap-2 border border-gray-200 px-5 py-3 rounded-xl font-medium hover:bg-gray-50 transition text-sm"
                >
                  <ChevronLeft className="w-4 h-4" /> Quay lại
                </button>
                <button
                  onClick={handleNext}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold hover:opacity-90 transition flex items-center justify-center gap-2 shadow-md shadow-blue-200"
                >
                  Tiếp tục <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Xác nhận */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-600" /> Xác nhận đơn hàng
              </h2>

              {/* Summary cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-2xl p-5 border">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Giao đến</h3>
                  <p className="font-semibold text-gray-900">{form.shipping_name}</p>
                  <p className="text-sm text-gray-600 mt-1">📞 {form.shipping_phone}</p>
                  <p className="text-sm text-gray-600 mt-1">📍 {form.shipping_address}</p>
                  {form.note && <p className="text-sm text-gray-500 italic mt-2">"{form.note}"</p>}
                </div>
                <div className="bg-gray-50 rounded-2xl p-5 border">
                  <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Thanh toán</h3>
                  <p className="font-semibold text-gray-900">
                    {PAYMENT_METHODS.find(m => m.value === form.payment_method)?.label}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {PAYMENT_METHODS.find(m => m.value === form.payment_method)?.desc}
                  </p>
                  {form.payment_method === 'PAYOS' && (
                    <p className="text-xs text-blue-600 mt-2 font-medium">
                      ⚡ Bạn sẽ được chuyển đến trang thanh toán PayOS
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setStep(1)}
                  className="flex items-center gap-2 border border-gray-200 px-5 py-3 rounded-xl font-medium hover:bg-gray-50 transition text-sm"
                >
                  <ChevronLeft className="w-4 h-4" /> Quay lại
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className={`flex-1 text-white py-3 rounded-xl font-bold hover:opacity-90 transition disabled:opacity-60 flex items-center justify-center gap-2 shadow-md ${
                    form.payment_method === 'PAYOS'
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 shadow-purple-200'
                      : 'bg-gradient-to-r from-green-600 to-emerald-600 shadow-green-200'
                  }`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : form.payment_method === 'PAYOS' ? (
                    <><Wallet className="w-4 h-4" /> Thanh toán với PayOS</>
                  ) : (
                    <><CheckCircle className="w-4 h-4" /> Xác nhận đặt hàng</>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
