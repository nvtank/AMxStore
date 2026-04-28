import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../api/axios';

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const { register, handleSubmit, reset } = useForm();
  const [editing, setEditing] = useState<string | null>(null);

  useEffect(() => { fetchProducts(); }, []);
  const fetchProducts = () => api.get('/products').then(res => setProducts(res.data.data || res.data));

  const onSubmit = async (data: any) => {
    data.price = Number(data.price); data.stock = Number(data.stock || 0);
    if (data.max_tension) data.max_tension = Number(data.max_tension);
    if (editing) { await api.put(`/products/${editing}`, data); setEditing(null); }
    else { await api.post('/products', data); }
    fetchProducts(); reset();
  };

  const handleDelete = async (id: string) => { if (confirm('Xóa sản phẩm này?')) { await api.delete(`/products/${id}`); fetchProducts(); } };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Quản lý sản phẩm</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border p-6">
          <h2 className="font-bold mb-4">{editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <input {...register('name', { required: true })} placeholder="Tên sản phẩm" className="w-full border p-2.5 rounded-lg text-sm" />
            <input {...register('brand')} placeholder="Thương hiệu" className="w-full border p-2.5 rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input {...register('price', { required: true })} type="number" placeholder="Giá (VND)" className="w-full border p-2.5 rounded-lg text-sm" />
              <input {...register('stock')} type="number" placeholder="Tồn kho" className="w-full border p-2.5 rounded-lg text-sm" />
            </div>
            <input {...register('image_url')} placeholder="URL Ảnh" className="w-full border p-2.5 rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input {...register('weight')} placeholder="Trọng lượng" className="w-full border p-2.5 rounded-lg text-sm" />
              <input {...register('grip_size')} placeholder="Cán" className="w-full border p-2.5 rounded-lg text-sm" />
              <input {...register('balance_point')} placeholder="Cân bằng" className="w-full border p-2.5 rounded-lg text-sm" />
              <input {...register('shaft_flexibility')} placeholder="Độ cứng" className="w-full border p-2.5 rounded-lg text-sm" />
            </div>
            <button className="w-full bg-blue-600 text-white py-2.5 rounded-lg font-bold text-sm">{editing ? 'Cập nhật' : 'Thêm'}</button>
            {editing && <button type="button" onClick={() => { setEditing(null); reset(); }} className="w-full border py-2.5 rounded-lg text-sm">Hủy</button>}
          </form>
        </div>
        <div className="lg:col-span-2 bg-white rounded-2xl border p-6">
          <h2 className="font-bold mb-4">Danh sách ({products.length})</h2>
          <div className="space-y-2 max-h-[600px] overflow-auto">
            {products.map(p => (
              <div key={p._id} className="flex items-center gap-3 p-3 border rounded-xl hover:bg-gray-50">
                <img src={p.image_url} className="w-12 h-12 object-cover rounded-lg bg-gray-100" />
                <div className="flex-1 min-w-0"><p className="font-medium text-sm truncate">{p.name}</p><p className="text-xs text-gray-500">{p.brand} · Kho: {p.stock || 0}</p></div>
                <p className="text-sm font-bold text-blue-600">{p.price?.toLocaleString()}đ</p>
                <button onClick={() => { setEditing(p._id); reset(p); }} className="text-xs text-blue-600 hover:underline">Sửa</button>
                <button onClick={() => handleDelete(p._id)} className="text-xs text-red-500 hover:underline">Xóa</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
