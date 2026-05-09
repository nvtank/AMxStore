import { useEffect, useState } from 'react';
import { Star, Trash2, CheckCircle, XCircle } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';
 
export function AdminReviews() {
  const [reviews, setReviews]   = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
 
  useEffect(() => { fetchReviews(); }, []);
 
  const fetchReviews = async () => {
    try { const res = await api.get('/reviews'); setReviews(res.data.data || []); }
    catch { toast.error('Không thể tải đánh giá'); }
    finally { setLoading(false); }
  };
 
  const handleDelete = async (id: string) => {
    if (!confirm('Xóa đánh giá này?')) return;
    try { await api.delete(`/reviews/${id}`); toast.success('Đã xóa'); fetchReviews(); }
    catch { toast.error('Không thể xóa'); }
  };
 
  const handleModerate = async (id: string, isApproved: boolean) => {
    try {
      await api.post(`/reviews/${id}/moderate`, { isApproved });
      toast.success(isApproved ? 'Đã duyệt đánh giá' : 'Đã ẩn đánh giá');
      fetchReviews();
    } catch { toast.error('Lỗi duyệt đánh giá'); }
  };
 
  if (loading) return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse space-y-3">
      {[1,2,3].map(i => <div key={i} className="h-20 bg-slate-100 rounded-xl" />)}
    </div>
  );
 
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Star className="w-5 h-5 text-blue-600" />
        <h1 className="text-[15px] font-bold text-slate-800">Đánh giá</h1>
        <span className="ml-1 px-2.5 py-0.5 bg-slate-100 text-slate-500 rounded-full text-[11px] font-semibold">
          {reviews.length}
        </span>
      </div>
 
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {reviews.length === 0
          ? <p className="text-center text-slate-400 py-16 text-sm">Chưa có đánh giá nào</p>
          : (
            <div className="divide-y divide-slate-100">
              {reviews.map(review => (
                <div key={review._id} className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
 
                  {/* Product thumb */}
                  {review.product?.image_url && (
                    <img src={review.product.image_url} alt=""
                      className="w-12 h-12 object-cover rounded-xl bg-slate-100 border border-slate-100 flex-shrink-0" />
                  )}
 
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="text-[13px] font-semibold text-slate-800">
                        {review.user?.name || review.user?.email || 'Ẩn danh'}
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-[12px] text-slate-400 truncate">{review.product?.name}</span>
                      <span className={`ml-auto px-2.5 py-0.5 rounded-full text-[11px] font-semibold
                        ${review.isApproved
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-600'}`}>
                        {review.isApproved ? 'Đã duyệt' : 'Chờ duyệt'}
                      </span>
                    </div>
 
                    {/* Stars */}
                    <div className="flex items-center gap-0.5 mb-1.5">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`w-3 h-3 ${s <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                      ))}
                      <span className="text-[11px] text-slate-400 ml-1.5">
                        {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
 
                    {review.comment && (
                      <p className="text-[13px] text-slate-600 line-clamp-2">{review.comment}</p>
                    )}
                  </div>
 
                  {/* Actions */}
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {review.isApproved
                      ? <button onClick={() => handleModerate(review._id, false)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-amber-500 hover:bg-amber-50 transition-colors"
                          title="Ẩn">
                          <XCircle className="w-4 h-4" />
                        </button>
                      : <button onClick={() => handleModerate(review._id, true)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg text-emerald-500 hover:bg-emerald-50 transition-colors"
                          title="Duyệt">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                    }
                    <button onClick={() => handleDelete(review._id)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-red-400 hover:bg-red-50 transition-colors"
                      title="Xóa">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
}
 
export default AdminReviews;
