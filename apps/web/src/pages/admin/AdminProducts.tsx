import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Package, Plus, Edit3, Trash2, X, Search } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive' | 'all'>('active');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [page, limit, search, statusFilter]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params: any = {
        page,
        limit,
        search: search || undefined,
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };
      if (statusFilter === 'active') params.isActive = true;
      if (statusFilter === 'inactive') params.isActive = false;

      const res = await api.get('/products/admin', { params });
      const payload = res.data;
      setProducts(payload.data || payload);
      setTotal(payload.total || 0);
      setTotalPages(payload.totalPages || 1);
    } catch {
      toast.error('Không thể tải sản phẩm');
    } finally {
      setLoading(false);
    }
  };


  const onSubmit = async (data: any) => {
    const formData = new FormData();
    formData.append('name', data.name);
    if (data.brand) formData.append('brand', data.brand);
    if (data.category) formData.append('category', data.category);
    formData.append('price', String(Number(data.price)));
    if (data.sale_price) formData.append('sale_price', String(Number(data.sale_price)));
    formData.append('stock', String(Number(data.stock || 0)));
    if (data.description) formData.append('description', data.description);
    
    if (data.weight) formData.append('weight', data.weight);
    if (data.grip_size) formData.append('grip_size', data.grip_size);
    if (data.balance_point) formData.append('balance_point', data.balance_point);
    if (data.shaft_flexibility) formData.append('shaft_flexibility', data.shaft_flexibility);
    if (data.max_tension) formData.append('max_tension', String(Number(data.max_tension)));
    
    formData.append('is_hot', String(data.is_hot === true || data.is_hot === 'true'));
    formData.append('is_new', String(data.is_new === true || data.is_new === 'true'));

    if (data.images && data.images.length > 0) {
      for (let i = 0; i < data.images.length; i++) {
        formData.append('images', data.images[i]);
      }
    }

    try {
      const config = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editing) {
        await api.put(`/products/${editing}`, formData, config);
        toast.success('Đã cập nhật sản phẩm');
        setEditing(null);
      } else {
        await api.post('/products', formData, config);
        toast.success('Đã thêm sản phẩm mới');
      }
      setShowForm(false);
      fetchProducts();
      reset();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Lỗi khi lưu sản phẩm');
    }
  };

  const handleEdit = (product: any) => {
    setEditing(product._id);
    setShowForm(true);
    reset({
      name: product.name,
      brand: product.brand,
      price: product.price,
      sale_price: product.sale_price || '',
      stock: product.stock,
      description: product.description,
      image_url: product.image_url,
      category: product.category?._id || product.category,
      weight: product.weight,
      grip_size: product.grip_size,
      balance_point: product.balance_point,
      shaft_flexibility: product.shaft_flexibility,
      max_tension: product.max_tension,
      is_hot: product.is_hot,
      is_new: product.is_new,
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ẩn sản phẩm này?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Đã ẩn sản phẩm');
      fetchProducts();
    } catch {
      toast.error('Không thể ẩn sản phẩm');
    }
  };

  const handleRestore = async (id: string) => {
    try {
      await api.patch(`/products/${id}/status`, { is_active: true });
      toast.success('Đã khôi phục sản phẩm');
      fetchProducts();
    } catch {
      toast.error('Không thể khôi phục sản phẩm');
    }
  };

  const formatPrice = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Package className="w-6 h-6 text-blue-600" />
          Quản lý sản phẩm
        </h1>
        <button
          onClick={() => { setShowForm(true); setEditing(null); reset({}); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-xl hover:bg-blue-700 transition font-semibold text-sm shadow-md shadow-blue-200"
        >
          <Plus className="w-4 h-4" /> Thêm sản phẩm
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white rounded-t-3xl z-10">
              <h2 className="text-lg font-bold text-gray-900">
                {editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button
                onClick={() => { setShowForm(false); setEditing(null); reset({}); }}
                className="p-2 hover:bg-gray-100 rounded-xl transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tên sản phẩm *</label>
                  <input {...register('name', { required: true })} placeholder="Yonex Astrox 99..." className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Thương hiệu</label>
                  <input {...register('brand')} placeholder="Yonex, Victor..." className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Danh mục</label>
                  <select {...register('category')} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((c: any) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Giá bán (VND) *</label>
                  <input {...register('price', { required: true })} type="number" placeholder="2500000" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Giá khuyến mãi (VND)</label>
                  <input {...register('sale_price')} type="number" placeholder="2000000" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tồn kho</label>
                  <input {...register('stock')} type="number" placeholder="0" className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Ảnh sản phẩm (Tối đa 5 ảnh)</label>
                  <input type="file" multiple accept="image/*" {...register('images')} className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white" />
                  <p className="text-xs text-gray-500 mt-1">Lưu ý: Nếu không chọn ảnh mới khi sửa, hệ thống sẽ giữ nguyên ảnh cũ.</p>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Mô tả</label>
                  <textarea {...register('description')} rows={3} placeholder="Mô tả sản phẩm..." className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                </div>
              </div>

              {/* Specs */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Thông số kỹ thuật</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <input {...register('weight')} placeholder="Trọng lượng" className="border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input {...register('grip_size')} placeholder="Cán cầm" className="border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input {...register('balance_point')} placeholder="Cân bằng" className="border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  <input {...register('shaft_flexibility')} placeholder="Độ cứng đũa" className="border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </div>


              {/* Flags */}
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input {...register('is_hot')} type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">🔥 Sản phẩm Hot</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input {...register('is_new')} type="checkbox" className="w-4 h-4 rounded border-gray-300 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">✨ Sản phẩm Mới</span>
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-linear-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-bold text-sm hover:opacity-90 transition disabled:opacity-60"
                >
                  {isSubmitting ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Thêm sản phẩm'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditing(null); reset({}); }}
                  className="px-6 border rounded-xl text-gray-600 hover:bg-gray-50 transition font-medium text-sm"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product List */}
      <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
        {/* Search bar */}
        <div className="p-4 border-b">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Tìm kiếm sản phẩm..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value as any); setPage(1); }}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white"
            >
              <option value="active">Đang bán</option>
              <option value="inactive">Đã ẩn</option>
              <option value="all">Tất cả</option>
            </select>
            <select
              value={limit}
              onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm bg-white"
            >
              <option value={10}>10 / trang</option>
              <option value={20}>20 / trang</option>
              <option value={50}>50 / trang</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}
          </div>
        ) : (
          <div className="divide-y max-h-150 overflow-auto">
            {products.map((p) => (
              <div key={p._id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition">
                <img
                  src={p.image_url || 'https://placehold.co/60'}
                  alt={p.name}
                  className="w-14 h-14 object-cover rounded-xl bg-gray-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-sm text-gray-900 truncate">{p.name}</p>
                    {p.is_hot && <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded-full font-bold shrink-0">Hot</span>}
                    {p.is_new && <span className="text-xs bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full font-bold shrink-0">Mới</span>}
                    {!p.is_active && <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full font-bold shrink-0">Ẩn</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{p.brand || '—'} · Kho: {p.stock || 0}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-blue-600 text-sm">{formatPrice(p.price)}</p>
                  {p.sale_price && <p className="text-xs text-gray-400 line-through">{formatPrice(p.sale_price)}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleEdit(p)}
                    className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition"
                    title="Sửa"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  {p.is_active ? (
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                      title="Ẩn"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleRestore(p._id)}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                      title="Khôi phục"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <p className="text-center text-gray-400 py-12">Không có sản phẩm nào</p>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <p>
          Tổng: <span className="font-semibold text-gray-900">{total}</span> sản phẩm
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded-lg border text-gray-600 disabled:opacity-50"
          >
            Trước
          </button>
          <span className="px-2">
            Trang {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg border text-gray-600 disabled:opacity-50"
          >
            Sau
          </button>
        </div>
      </div>
    </div>
  );
}
