import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import api from '../api/axios';

export default function AdminDashboard() {
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const { register, handleSubmit, reset } = useForm();
  
  const fetchProducts = () => api.get('/products').then(res => setProducts(res.data));
  const fetchOrders = () => api.get('/orders').then(res => setOrders(res.data));

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  const onAddProduct = async (data: any) => {
    await api.post('/products', { ...data, price: Number(data.price), max_tension: Number(data.max_tension) });
    fetchProducts();
    reset();
    alert('Thêm sản phẩm thành công');
  };

  const updateOrderStatus = async (id: string, status: string) => {
    await api.put(`/orders/${id}/status`, { status });
    fetchOrders();
  };

  return (
    <div className="space-y-12">
      <div>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 mb-8">
          Admin Dashboard
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="col-span-1 bg-white p-6 rounded-2xl shadow-sm border">
            <h2 className="text-xl font-bold mb-4">Thêm Vợt Cầu Lông Mới</h2>
            <form onSubmit={handleSubmit(onAddProduct)} className="space-y-4">
              <input {...register('name', {required:true})} placeholder="Tên sản phẩm" className="w-full border p-2 rounded" />
              <input {...register('brand')} placeholder="Thương hiệu (Yonex, Victor...)" className="w-full border p-2 rounded" />
              <input {...register('price', {required:true})} type="number" placeholder="Giá (VND)" className="w-full border p-2 rounded" />
              <input {...register('image_url')} placeholder="URL Ảnh" className="w-full border p-2 rounded" />
              
              <div className="grid grid-cols-2 gap-2 border-t pt-4">
                <input {...register('weight')} placeholder="Trọng lượng (3U, 4U)" className="w-full border p-2 rounded text-sm" />
                <input {...register('grip_size')} placeholder="Kích thước cán (G4)" className="w-full border p-2 rounded text-sm" />
                <input {...register('balance_point')} placeholder="Điểm cân bằng" className="w-full border p-2 rounded text-sm" />
                <input {...register('shaft_flexibility')} placeholder="Độ cứng (Stiff)" className="w-full border p-2 rounded text-sm" />
                <input {...register('max_tension')} type="number" placeholder="Mức căng tối đa (lbs)" className="w-full border p-2 rounded text-sm col-span-2" />
              </div>
              
              <button className="w-full bg-blue-600 text-white font-bold py-2 rounded mt-2">Thêm Sản Phẩm</button>
            </form>
          </div>

          <div className="col-span-2 space-y-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border">
              <h2 className="text-xl font-bold mb-4">Quản Lý Đơn Hàng</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b bg-gray-50">
                      <th className="p-3">Mã Đơn</th>
                      <th className="p-3">Người dùng</th>
                      <th className="p-3">Tổng Tiền</th>
                      <th className="p-3">Trạng Thái</th>
                      <th className="p-3">Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(o => (
                      <tr key={o._id} className="border-b">
                        <td className="p-3 text-sm text-gray-500">{o._id.substring(0, 8)}...</td>
                        <td className="p-3 font-medium">{o.user?.email}</td>
                        <td className="p-3">{o.total_amount.toLocaleString()} đ</td>
                        <td className="p-3 font-bold text-xs">{o.status}</td>
                        <td className="p-3 space-x-2">
                          <select 
                            value={o.status} 
                            onChange={(e) => updateOrderStatus(o._id, e.target.value)}
                            className="border rounded px-2 py-1 text-sm bg-gray-50"
                          >
                            <option value="PENDING">PENDING</option>
                            <option value="PROCESSING">PROCESSING</option>
                            <option value="SHIPPED">SHIPPED</option>
                            <option value="DELIVERED">DELIVERED</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-sm border">
              <h2 className="text-xl font-bold mb-4">Danh sách sản phẩm hiện có</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {products.map(p => (
                   <div key={p._id} className="border rounded p-2 text-sm flex gap-2 items-center">
                     <img src={p.image_url} className="w-10 h-10 object-cover rounded bg-gray-100" />
                     <span className="truncate flex-1">{p.name}</span>
                   </div>
                 ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
