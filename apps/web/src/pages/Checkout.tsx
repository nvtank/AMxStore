import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import api from '../api/axios';
import { MapPin, CreditCard, CheckCircle } from 'lucide-react';

const STEPS = ['Địa chỉ', 'Thanh toán', 'Xác nhận'];

export default function Checkout() {
  const { user } = useAuthStore();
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

  const handleChange = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async () => {
    if (!form.shipping_name || !form.shipping_phone || !form.shipping_address) {
      alert('Vui lòng điền đầy đủ thông tin giao hàng'); setStep(0); return;
    }
    setLoading(true);
    try {
      await api.post('/orders', form);
      alert('🎉 Đặt hàng thành công!');
      navigate('/profile');
    } catch (e: any) { alert(e.response?.data?.message || 'Có lỗi xảy ra'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-center gap-4 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${i <= step ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-sm font-medium ${i <= step ? 'text-gray-900' : 'text-gray-400'}`}>{label}</span>
            {i < 2 && <div className={`w-12 h-0.5 ${i < step ? 'bg-blue-600' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>
      <div className="bg-white rounded-3xl shadow-sm border p-8">
        {step === 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4"><MapPin className="w-5 h-5 text-blue-600" /><h2 className="text-xl font-bold">Thông tin giao hàng</h2></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Họ tên người nhận</label><input value={form.shipping_name} onChange={(e) => handleChange('shipping_name', e.target.value)} className="w-full border rounded-xl px-4 py-3" placeholder="Nguyễn Văn A" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label><input value={form.shipping_phone} onChange={(e) => handleChange('shipping_phone', e.target.value)} className="w-full border rounded-xl px-4 py-3" placeholder="0912345678" /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label><textarea value={form.shipping_address} onChange={(e) => handleChange('shipping_address', e.target.value)} className="w-full border rounded-xl px-4 py-3" rows={3} /></div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label><input value={form.note} onChange={(e) => handleChange('note', e.target.value)} className="w-full border rounded-xl px-4 py-3" /></div>
            <button onClick={() => setStep(1)} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition mt-4">Tiếp tục</button>
          </div>
        )}
        {step === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4"><CreditCard className="w-5 h-5 text-blue-600" /><h2 className="text-xl font-bold">Thanh toán</h2></div>
            {[{ v: 'COD', l: '💵 COD', d: 'Trả tiền khi nhận hàng' }, { v: 'VNPAY', l: '🏦 VNPay', d: 'Sắp ra mắt', dis: true }, { v: 'MOMO', l: '📱 MoMo', d: 'Sắp ra mắt', dis: true }].map(m => (
              <label key={m.v} className={`block border rounded-xl p-4 cursor-pointer ${form.payment_method === m.v ? 'border-blue-500 bg-blue-50' : ''} ${m.dis ? 'opacity-50' : ''}`}>
                <div className="flex items-center gap-3">
                  <input type="radio" name="pay" value={m.v} checked={form.payment_method === m.v} onChange={() => !m.dis && handleChange('payment_method', m.v)} disabled={m.dis} className="w-4 h-4 text-blue-600" />
                  <div><p className="font-medium">{m.l}</p><p className="text-xs text-gray-500">{m.d}</p></div>
                </div>
              </label>
            ))}
            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(0)} className="flex-1 border py-4 rounded-xl font-medium hover:bg-gray-50">Quay lại</button>
              <button onClick={() => setStep(2)} className="flex-1 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700">Tiếp tục</button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4"><CheckCircle className="w-5 h-5 text-blue-600" /><h2 className="text-xl font-bold">Xác nhận</h2></div>
            <div className="bg-gray-50 rounded-xl p-4"><h3 className="font-semibold mb-2">Giao đến:</h3><p className="text-sm text-gray-600">{form.shipping_name} • {form.shipping_phone}</p><p className="text-sm text-gray-600">{form.shipping_address}</p></div>
            <div className="bg-gray-50 rounded-xl p-4"><h3 className="font-semibold">Thanh toán:</h3><p className="text-sm text-gray-600 mt-1">{form.payment_method === 'COD' ? '💵 COD' : form.payment_method}</p></div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setStep(1)} className="flex-1 border py-4 rounded-xl font-medium hover:bg-gray-50">Quay lại</button>
              <button onClick={handleSubmit} disabled={loading} className="flex-1 bg-green-600 text-white py-4 rounded-xl font-bold hover:bg-green-700 disabled:bg-green-300">{loading ? 'Đang xử lý...' : '✅ Đặt hàng'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
