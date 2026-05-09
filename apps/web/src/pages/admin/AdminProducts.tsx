import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Package, Plus, Edit3, Trash2, X, Search, RotateCcw } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';

const fmt = (p: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

export default function AdminProducts() {
  const [products, setProducts]         = useState<any[]>([]);
  const [categories, setCategories]     = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState<'active'|'inactive'|'all'>('active');
  const [page, setPage]                 = useState(1);
  const [limit, setLimit]               = useState(10);
  const [totalPages, setTotalPages]     = useState(1);
  const [total, setTotal]               = useState(0);
  const [editing, setEditing]           = useState<string | null>(null);
  const [showForm, setShowForm]         = useState(false);

  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm();

  useEffect(() => { api.get('/categories').then(r => setCategories(r.data)); }, []);
  useEffect(() => { fetchProducts(); }, [page, limit, search, statusFilter]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params: any = { page, limit, search: search || undefined, sortBy: 'createdAt', sortOrder: 'desc' };
      if (statusFilter === 'active')   params.isActive = true;
      if (statusFilter === 'inactive') params.isActive = false;
      const res = await api.get('/products/admin', { params });
      setProducts(res.data.data || res.data);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch { toast.error('Không thể tải sản phẩm'); }
    finally { setLoading(false); }
  };

  const onSubmit = async (data: any) => {
    const fd = new FormData();
    ['name','brand','category','description','weight','grip_size','balance_point','shaft_flexibility'].forEach(k => {
      if (data[k]) fd.append(k, data[k]);
    });
    fd.append('price', String(Number(data.price)));
    if (data.sale_price)  fd.append('sale_price', String(Number(data.sale_price)));
    if (data.max_tension) fd.append('max_tension', String(Number(data.max_tension)));
    fd.append('stock',  String(Number(data.stock || 0)));
    fd.append('is_hot', String(data.is_hot === true || data.is_hot === 'true'));
    fd.append('is_new', String(data.is_new === true || data.is_new === 'true'));
    if (data.images?.length) {
      for (let i = 0; i < data.images.length; i++) fd.append('images', data.images[i]);
    }
    try {
      const cfg = { headers: { 'Content-Type': 'multipart/form-data' } };
      if (editing) { await api.put(`/products/${editing}`, fd, cfg); toast.success('Đã cập nhật sản phẩm'); }
      else          { await api.post('/products', fd, cfg);           toast.success('Đã thêm sản phẩm mới'); }
      setShowForm(false); setEditing(null); reset();
      fetchProducts();
    } catch (e: any) { toast.error(e.response?.data?.message || 'Lỗi khi lưu sản phẩm'); }
  };

  const handleEdit = (p: any) => {
    setEditing(p._id); setShowForm(true);
    reset({ name:p.name, brand:p.brand, price:p.price, sale_price:p.sale_price||'',
      stock:p.stock, description:p.description, category:p.category?._id||p.category,
      weight:p.weight, grip_size:p.grip_size, balance_point:p.balance_point,
      shaft_flexibility:p.shaft_flexibility, max_tension:p.max_tension,
      is_hot:p.is_hot, is_new:p.is_new });
  };

  const handleDelete  = async (id: string) => {
    if (!confirm('Ẩn sản phẩm này?')) return;
    try { await api.delete(`/products/${id}`); toast.success('Đã ẩn sản phẩm'); fetchProducts(); }
    catch { toast.error('Không thể ẩn sản phẩm'); }
  };

  const handleRestore = async (id: string) => {
    try { await api.patch(`/products/${id}/status`, { is_active: true }); toast.success('Đã khôi phục'); fetchProducts(); }
    catch { toast.error('Không thể khôi phục'); }
  };

  // ── Input / Label helpers ──────────────────────────────────────────────────
  const inputCls = 'w-full border border-slate-200 rounded-xl px-3 py-2.5 text-[13px] bg-white text-slate-800 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition placeholder:text-slate-400';
  const labelCls = 'block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1.5';

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-blue-600" />
          <h1 className="text-[15px] font-bold text-slate-800">Sản phẩm</h1>
          <span className="ml-1 px-2.5 py-0.5 bg-slate-100 text-slate-500 rounded-full text-[11px] font-semibold">
            {total}
          </span>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); reset({}); }}
          className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-xl
            text-[13px] font-semibold hover:bg-blue-700 transition-colors shadow-sm shadow-blue-200"
        >
          <Plus className="w-4 h-4" /> Thêm sản phẩm
        </button>
      </div>

      {/* ── MODAL FORM ─────────────────────────────────────────────────────── */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={e => { if (e.target === e.currentTarget) { setShowForm(false); setEditing(null); reset({}); } }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10 rounded-t-2xl">
              <h2 className="text-[15px] font-bold text-slate-800">
                {editing ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button onClick={() => { setShowForm(false); setEditing(null); reset({}); }}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className={labelCls}>Tên sản phẩm *</label>
                  <input {...register('name', { required: true })} className={inputCls} placeholder="Yonex Astrox 99..." />
                </div>
                <div>
                  <label className={labelCls}>Thương hiệu</label>
                  <input {...register('brand')} className={inputCls} placeholder="Yonex, Victor..." />
                </div>
                <div>
                  <label className={labelCls}>Danh mục</label>
                  <select {...register('category')} className={inputCls}>
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Giá bán (VND) *</label>
                  <input {...register('price', { required: true })} type="number" className={inputCls} placeholder="2500000" />
                </div>
                <div>
                  <label className={labelCls}>Giá khuyến mãi (VND)</label>
                  <input {...register('sale_price')} type="number" className={inputCls} placeholder="2000000" />
                </div>
                <div>
                  <label className={labelCls}>Tồn kho</label>
                  <input {...register('stock')} type="number" className={inputCls} placeholder="0" />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Ảnh sản phẩm (tối đa 5)</label>
                  <input type="file" multiple accept="image/*" {...register('images')}
                    className={`${inputCls} cursor-pointer file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-[12px] file:font-semibold file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100`} />
                  <p className="text-[11px] text-slate-400 mt-1">Không chọn ảnh mới khi sửa → giữ nguyên ảnh cũ</p>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Mô tả</label>
                  <textarea {...register('description')} rows={3} className={inputCls} placeholder="Mô tả sản phẩm..." />
                </div>
              </div>

              {/* Specs */}
              <div>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Thông số kỹ thuật</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { key: 'weight',           ph: 'Trọng lượng' },
                    { key: 'grip_size',        ph: 'Cán cầm'     },
                    { key: 'balance_point',    ph: 'Cân bằng'    },
                    { key: 'shaft_flexibility',ph: 'Độ cứng'     },
                  ].map(s => (
                    <input key={s.key} {...register(s.key)} placeholder={s.ph}
                      className={inputCls} />
                  ))}
                </div>
              </div>

              {/* Flags */}
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer text-[13px] text-slate-700 font-medium">
                  <input {...register('is_hot')} type="checkbox" className="w-4 h-4 rounded accent-blue-600" />
                  🔥 Hot
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[13px] text-slate-700 font-medium">
                  <input {...register('is_new')} type="checkbox" className="w-4 h-4 rounded accent-blue-600" />
                  ✨ Mới
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={isSubmitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl
                    text-[13px] font-bold transition-colors disabled:opacity-60 shadow-sm shadow-blue-200">
                  {isSubmitting ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Thêm sản phẩm'}
                </button>
                <button type="button"
                  onClick={() => { setShowForm(false); setEditing(null); reset({}); }}
                  className="px-6 border border-slate-200 rounded-xl text-[13px] text-slate-600
                    hover:bg-slate-50 transition-colors font-medium">
                  Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── PRODUCT LIST ───────────────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 border-b border-slate-100">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Tìm kiếm sản phẩm..."
              className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-[13px]
                bg-slate-50 focus:bg-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition"
            />
          </div>
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value as any); setPage(1); }}
            className="border border-slate-200 rounded-xl px-3 py-2 text-[13px] bg-white text-slate-700 outline-none cursor-pointer">
            <option value="active">Đang bán</option>
            <option value="inactive">Đã ẩn</option>
            <option value="all">Tất cả</option>
          </select>
          <select value={limit} onChange={e => { setLimit(Number(e.target.value)); setPage(1); }}
            className="border border-slate-200 rounded-xl px-3 py-2 text-[13px] bg-white text-slate-700 outline-none cursor-pointer">
            <option value={10}>10 / trang</option>
            <option value={20}>20 / trang</option>
            <option value={50}>50 / trang</option>
          </select>
        </div>

        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1,2,3].map(i => <div key={i} className="h-14 bg-slate-100 rounded-xl" />)}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {products.map(p => (
              <div key={p._id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                <img
                  src={p.image_url || 'https://placehold.co/48'}
                  alt={p.name}
                  className="w-12 h-12 object-cover rounded-xl bg-slate-100 flex-shrink-0 border border-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-[13px] font-semibold text-slate-800 truncate">{p.name}</p>
                    {p.is_hot  && <span className="px-1.5 py-0.5 bg-amber-50 text-amber-600 rounded-md text-[10px] font-bold">Hot</span>}
                    {p.is_new  && <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[10px] font-bold">Mới</span>}
                    {!p.is_active && <span className="px-1.5 py-0.5 bg-slate-100 text-slate-400 rounded-md text-[10px] font-bold">Ẩn</span>}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{p.brand || '—'} · Kho: {p.stock ?? 0}</p>
                </div>
                <div className="text-right flex-shrink-0 min-w-[90px]">
                  <p className="text-[13px] font-bold text-blue-600">{fmt(p.price)}</p>
                  {p.sale_price && <p className="text-[11px] text-slate-400 line-through">{fmt(p.sale_price)}</p>}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button onClick={() => handleEdit(p)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg text-blue-500 hover:bg-blue-50 transition-colors">
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {p.is_active
                    ? <button onClick={() => handleDelete(p._id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    : <button onClick={() => handleRestore(p._id)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-emerald-500 hover:bg-emerald-50 transition-colors">
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                  }
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <p className="text-center text-slate-400 py-12 text-sm">Không có sản phẩm nào</p>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-[13px] text-slate-500">
        <p>Tổng: <span className="font-semibold text-slate-800">{total}</span> sản phẩm</p>
        <div className="flex items-center gap-1.5">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
            className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors">
            ← Trước
          </button>
          <span className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-[12px] font-semibold">
            {page} / {totalPages}
          </span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
            className="px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 transition-colors">
            Sau →
          </button>
        </div>
      </div>
    </div>
  );
}