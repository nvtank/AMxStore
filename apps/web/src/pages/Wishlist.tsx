import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { toast } from '../store/useToastStore';
import { fadeInUp, staggerContainer, staggerItem } from '../lib/animations';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      const res = await api.get('/wishlist');
      setProducts(res.data?.products || []);
    } catch {
      toast.error('Không thể tải danh sách yêu thích');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWishlist(); }, []);

  const handleRemove = async (productId: string) => {
    try {
      await api.post(`/wishlist/toggle/${productId}`);
      setProducts(prev => prev.filter(p => p._id !== productId));
      toast.info('Đã xóa khỏi danh sách yêu thích');
    } catch {
      toast.error('Có lỗi xảy ra');
    }
  };

  if (loading) return (
    <div className="animate-pulse space-y-6">
      <div className="h-10 bg-slate-100 rounded-xl w-1/4" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => <div key={i} className="aspect-square bg-slate-50 rounded-2xl border" />)}
      </div>
    </div>
  );

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
      className="space-y-8"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
          <Heart className="w-5 h-5 text-red-500 fill-red-500" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">Danh Sách Yêu Thích</h1>
        <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2.5 py-1 rounded-full">
          {products.length} sản phẩm
        </span>
      </div>

      {products.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm"
        >
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="w-10 h-10 text-red-200" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Danh sách trống</h2>
          <p className="text-slate-400 mb-8">Hãy thêm những sản phẩm bạn thích vào đây nhé!</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-brand-600 text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-brand-700 transition shadow-lg shadow-brand-100"
          >
            Tiếp tục mua sắm
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {products.map((product) => (
              <motion.div
                key={product._id}
                variants={staggerItem}
                layout
                className="relative group"
              >
                <ProductCard product={product} />
                <button
                  onClick={() => handleRemove(product._id)}
                  className="absolute top-3 right-3 z-20 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-md text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                  title="Xóa khỏi yêu thích"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}
