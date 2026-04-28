import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../api/axios';

export default function AdminVouchers() {
  const [vouchers, setVouchers] = useState<any[]>([]);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => { fetchVouchers(); }, []);
  const fetchVouchers = () => api.get('/vouchers').then(res => setVouchers(res.data));

  const onSubmit = async (data: any) => {
    data.value = Number(data.value);
    data.min_order_amount = Number(data.min_order_amount || 0);
    if (data.max_discount) data.max_discount = Number(data.max_discount);
    if (data.usage_limit) data.usage_limit = Number(data.usage_limit);
    await api.post('/vouchers', data);
    fetchVouchers(); reset();
  };

  const handleDelete = async (id: string) => { await api.delete(`/vouchers/${id}`); fetchVouchers(); };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Quản lý Voucher</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold mb-4">Tạo voucher mới</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <input {...register('code', { required: true })} placeholder="Mã (VD: SALE50)" className="w-full border p-2.5 rounded-lg text-sm uppercase" />
            <select {...register('type', { required: true })} className="w-full border p-2.5 rounded-lg text-sm">
              <option value="PERCENT">Giảm %</option><option value="FIXED">Giảm cố định</option>
            </select>
            <input {...register('value', { required: true })} type="number" placeholder="Giá trị (% hoặc VND)" className="w-full border p-2.5 rounded-lg text-sm" />
            <input {...register('min_order_amount')} type="number" placeholder="Đơn tối thiểu (VND)" className="w-full border p-2.5 rounded-lg text-sm" />
            <input {...register('max_discount')} type="number" placeholder="Giảm tối đa (VND)" className="w-full border p-2.5 rounded-lg text-sm" />
            <input {...register('expiry_date')} type="date" className="w-full border p-2.5 rounded-lg text-sm" />
            <input {...register('usage_limit')} type="number" placeholder="Giới hạn sử dụng (-1 = vô hạn)" className="w-full border p-2.5 rounded-lg text-sm" />
            <input {...register('description')} placeholder="Mô tả" className="w-full border p-2.5 rounded-lg text-sm" />
            <button className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-bold text-sm">Tạo voucher</button>
          </form>
        </div>
        <div className="lg:col-span-2 bg-white rounded-2xl border p-6">
          <h2 className="font-bold mb-4">Danh sách voucher</h2>
          <div className="space-y-2">
            {vouchers.map(v => (
              <div key={v._id} className="flex items-center justify-between p-3 border rounded-xl">
                <div><p className="font-mono font-bold text-blue-600">{v.code}</p><p className="text-xs text-gray-500">{v.type === 'PERCENT' ? `${v.value}%` : `${v.value?.toLocaleString()}đ`} · Min: {v.min_order_amount?.toLocaleString()}đ · Đã dùng: {v.used_count}/{v.usage_limit === -1 ? '∞' : v.usage_limit}</p></div>
                <button onClick={() => handleDelete(v._id)} className="text-xs text-red-500 hover:underline">Xóa</button>
              </div>
            ))}
            {vouchers.length === 0 && <p className="text-center text-gray-400 py-4">Chưa có voucher nào</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
