import { motion } from 'motion/react';
import { Star, Quote } from 'lucide-react';
import { staggerContainer, staggerItem } from '../../lib/animations';
import MotionWrapper from '../MotionWrapper';

const TESTIMONIALS = [
  {
    name: 'Nguyễn Tiến Minh',
    role: 'VĐV Chuyên nghiệp',
    avatar: '🏸',
    rating: 5,
    comment: 'Chất lượng vợt tuyệt vời, dịch vụ tư vấn chuyên nghiệp. Tôi đã mua hàng chục chiếc vợt ở đây và luôn hài lòng.',
  },
  {
    name: 'Trần Thanh Hùng',
    role: 'HLV Cầu lông',
    avatar: '🎯',
    rating: 5,
    comment: 'AMxStore là nơi tôi tin tưởng để mua vợt cho các học viên. Hàng chính hãng, giá cạnh tranh, giao hàng nhanh.',
  },
  {
    name: 'Lê Minh Anh',
    role: 'Người chơi nghiệp dư',
    avatar: '⭐',
    rating: 5,
    comment: 'Mình là người mới chơi và được tư vấn rất nhiệt tình. Vợt chất lượng tốt, phù hợp với từng trình độ.',
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-20 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <MotionWrapper className="text-center mb-14">
          <span className="inline-block text-sm font-semibold text-brand-600 bg-brand-50 px-4 py-1.5 rounded-full mb-4">
            💬 Đánh giá
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
            Khách Hàng <span className="gradient-text">Nói Gì?</span>
          </h2>
        </MotionWrapper>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={i}
              variants={staggerItem}
              className="relative bg-white rounded-2xl border border-slate-100 p-8 hover:shadow-xl hover:shadow-brand-100/30 transition-all duration-300 group"
            >
              <Quote className="absolute top-6 right-6 w-8 h-8 text-slate-100 group-hover:text-brand-100 transition-colors" />
              <div className="flex items-center gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">"{t.comment}"</p>
              <div className="flex items-center gap-3 pt-4 border-t border-slate-50">
                <div className="w-10 h-10 bg-gradient-to-br from-brand-50 to-cyan-50 rounded-full flex items-center justify-center text-xl">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{t.name}</p>
                  <p className="text-xs text-slate-400">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
