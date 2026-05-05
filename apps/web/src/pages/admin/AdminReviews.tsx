import { useEffect, useState } from 'react';
import { Star, Trash2, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';

export default function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await api.get('/reviews');
      setReviews(res.data.data || []);
    } catch {
      toast.error('Không thể tải đánh giá');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Xóa đánh giá này?')) return;
    try {
      await api.delete(`/reviews/${id}`);
      toast.success('Đã xóa đánh giá');
      fetchReviews();
    } catch {
      toast.error('Không thể xóa đánh giá');
    }
  };

  const handleModerate = async (id: string, isApproved: boolean) => {
    try {
      await api.post(`/reviews/${id}/moderate`, { isApproved });
      toast.success(isApproved ? 'Đã duyệt đánh giá' : 'Đã ẩn đánh giá');
      fetchReviews();
    } catch {
      toast.error('Lỗi duyệt đánh giá');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Quản lý đánh giá</h1>
        <div className="bg-white rounded-2xl border p-6 animate-pulse space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 bg-gray-200 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-blue-600" />
          Quản lý đánh giá
        </h1>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full font-medium">
          {reviews.length} đánh giá
        </span>
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="bg-white rounded-2xl border p-12 text-center text-gray-400">
            Chưa có đánh giá nào
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="bg-white rounded-2xl border p-5 hover:shadow-md transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  {/* Product image */}
                  {review.product?.image_url && (
                    <img
                      src={review.product.image_url}
                      alt={review.product.name}
                      className="w-14 h-14 object-cover rounded-xl bg-gray-100 shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-semibold text-sm text-gray-900">
                        {review.user?.name || review.user?.email || 'Ẩn danh'}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500 truncate">{review.product?.name}</span>
                      <span
                        className={`ml-auto px-2 py-0.5 rounded-full text-xs font-bold ${
                          review.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {review.isApproved ? 'Đã duyệt' : 'Chờ duyệt'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                        />
                      ))}
                      <span className="text-xs text-gray-500 ml-1">
                        {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="text-sm text-gray-700 line-clamp-2">{review.comment}</p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {!review.isApproved ? (
                    <button
                      onClick={() => handleModerate(review._id, true)}
                      className="p-2 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg transition"
                      title="Duyệt"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleModerate(review._id, false)}
                      className="p-2 bg-yellow-50 text-yellow-600 hover:bg-yellow-100 rounded-lg transition"
                      title="Ẩn"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(review._id)}
                    className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg transition"
                    title="Xóa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
