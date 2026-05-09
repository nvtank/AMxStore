import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Tag, Trash2 } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';
 
const fmt = (p: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);
 
export function AdminVouchers() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();
 
  useEffect(() => { fetchVouchers(); }, []);
 
  const fetchVouchers = () =>
    api.get('/vouchers').then(res => setVouchers(res.data)).catch(() => toast.error('Không thể tải voucher'));
 
  const onSubmit = async (data: any) => {
    data.value             = Number(data.value);
    data.min_order_amount  = Number(data.min_order_amount || 0);
    if (data.max_discount) data.max_discount = Number(data.max_discount);
    if (data.usage_limit)  data.usage_limit  = Number(data.usage_limit);
    try {
      await api.post('/vouchers', data);
      toast.success('Đã tạo voucher ' + data.code);
      fetchVouchers(); reset();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Lỗi tạo voucher'); }
  };
 
  const handleDelete = async (id: string) => {
    if (!confirm('Xóa voucher này?')) return;
    try { await api.delete(`/vouchers/${id}`); toast.success('Đã xóa voucher'); fetchVouchers(); }
    catch { toast.error('Không thể xóa voucher'); }
  };
 
  const inputCls = 'w-full border border-slate-200 rounded-xl px-3 py-2.5 text-[13px] bg-white text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition placeholder:text-slate-400';
 
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Tag className="w-5 h-5 text-blue-600" />
        <h1 className="text-[15px] font-bold text-slate-800">Voucher</h1>
      </div>
 
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
 
        {/* Create form */}
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-[14px] font-bold text-slate-800">Tạo voucher mới</h2>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="px-5 py-4 space-y-3">
            {[
              { key: 'code',             ph: 'Mã (VD: SALE50)',            type: 'text',   extra: { required: true, style: { textTransform: 'uppercase' } } },
              { key: 'value',            ph: 'Giá trị (% hoặc VND)',       type: 'number', extra: { required: true } },
              { key: 'min_order_amount', ph: 'Đơn tối thiểu (VND)',        type: 'number', extra: {} },
              { key: 'max_discount',     ph: 'Giảm tối đa (VND)',           type: 'number', extra: {} },
              { key: 'usage_limit',      ph: 'Giới hạn dùng (-1 = vô hạn)',type: 'number', extra: {} },
              { key: 'expiry_date',      ph: '',                            type: 'date',   extra: {} },
              { key: 'description',      ph: 'Mô tả',                      type: 'text',   extra: {} },
            ].map(f => (
              <input
                key={f.key}
                {...register(f.key, f.extra as any)}
                type={f.type}
                placeholder={f.ph}
                className={inputCls}
              />
            ))}
 
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Loại giảm
              </label>
              <select {...register('type', { required: true })} className={inputCls}>
                <option value="PERCENT">Giảm %</option>
                <option value="FIXED">Giảm cố định</option>
              </select>
            </div>
 
            <button type="submit" disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl
                text-[13px] font-bold transition-colors disabled:opacity-60 mt-1 shadow-sm shadow-blue-200">
              {isSubmitting ? 'Đang tạo...' : 'Tạo voucher'}
            </button>
          </form>
        </div>
 
        {/* Voucher list */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-[14px] font-bold text-slate-800">Danh sách voucher</h2>
            <span className="text-[11px] font-semibold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full">
              {vouchers.length}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {vouchers.length === 0
              ? <p className="text-center text-slate-400 py-12 text-sm">Chưa có voucher nào</p>
              : vouchers.map(v => (
                <div key={v._id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-mono font-bold text-[14px] text-blue-600 tracking-wider">{v.code}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {v.type === 'PERCENT' ? `${v.value}%` : fmt(v.value)} · Min: {fmt(v.min_order_amount)} ·
                      Đã dùng: {v.used_count}/{v.usage_limit === -1 ? '∞' : v.usage_limit}
                    </p>
                    {v.description && (
                      <p className="text-[11px] text-slate-400">{v.description}</p>
                    )}
                  </div>
                  {v.expiry_date && (
                    <span className="text-[11px] text-slate-400 flex-shrink-0">
                      HSD: {new Date(v.expiry_date).toLocaleDateString('vi-VN')}
                    </span>
                  )}
                  <button onClick={() => handleDelete(v._id)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400
                      hover:bg-red-50 transition-colors flex-shrink-0">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}
export default AdminVouchers;