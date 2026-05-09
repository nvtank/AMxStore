import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, ShoppingCart } from 'lucide-react';
import { staggerContainer, staggerItem } from '../../lib/animations';
import MotionWrapper from '../MotionWrapper';
import api from '../../api/axios';

export default function FeaturedProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products', { params: { limit: 8, sortBy: 'createdAt', sortOrder: 'desc' } })
      .then(res => setProducts(res.data.data || res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatPrice = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto">
        <MotionWrapper className="text-center mb-12">
          <span className="inline-block text-sm font-semibold text-brand-600 bg-brand-50 px-4 py-1.5 rounded-full mb-4">
            ✨ Sản phẩm nổi bật
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
            Vợt Cầu Lông <span className="gradient-text">Cao Cấp</span>
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto">
            Khám phá những mẫu vợt mới nhất với công nghệ tiên tiến, được các tuyển thủ chuyên nghiệp tin dùng
          </p>
        </MotionWrapper>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
                <div className="aspect-square bg-slate-100" />
                <div className="p-4 space-y-3">
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                  <div className="h-4 bg-slate-100 rounded w-3/4" />
                  <div className="h-5 bg-slate-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-5"
          >
            {products.slice(0, 8).map(product => {
              const discount = product.sale_price
                ? Math.round(((product.price - product.sale_price) / product.price) * 100)
                : 0;
              return (
                <motion.div key={product._id} variants={staggerItem}>
                  <Link
                    to={`/products/${product._id}`}
                    className="group block bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:shadow-brand-100/50 hover:-translate-y-1 transition-all duration-300"
                  >
                    <div className="relative aspect-square bg-slate-50 overflow-hidden">
                      <img
                        src={product.image_url || 'https://placehold.co/400x400?text=Vợt'}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                      />
                      {discount > 0 && (
                        <span className="absolute top-3 left-3 bg-gradient-to-r from-red-500 to-rose-500 text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-md">
                          -{discount}%
                        </span>
                      )}
                      {product.is_hot && (
                        <span className="absolute top-3 right-3 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
                          🔥 Hot
                        </span>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                    <div className="p-4">
                      <p className="text-[11px] font-semibold text-brand-500 uppercase tracking-wider mb-1">
                        {product.brand || 'Premium'}
                      </p>
                      <h3 className="text-sm font-bold text-slate-800 line-clamp-2 mb-2 group-hover:text-brand-600 transition-colors">
                        {product.name}
                      </h3>
                      {product.averageRating > 0 && (
                        <div className="flex items-center gap-1 mb-2">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="text-xs text-slate-500 font-medium">{product.averageRating}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        {product.sale_price ? (
                          <>
                            <span className="text-base font-bold text-red-600">{formatPrice(product.sale_price)}</span>
                            <span className="text-xs text-slate-400 line-through">{formatPrice(product.price)}</span>
                          </>
                        ) : (
                          <span className="text-base font-bold text-brand-600">{formatPrice(product.price)}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {/* CTA */}
        <MotionWrapper className="text-center mt-12" delay={0.3}>
          <Link
            to="/products"
            className="group inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition shadow-lg hover:shadow-xl"
          >
            Xem tất cả sản phẩm
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </MotionWrapper>
      </div>
    </section>
  );
}
