import { motion } from 'motion/react';
import { ShieldCheck, Zap, Trophy, Heart } from 'lucide-react';
import MotionWrapper from '../MotionWrapper';
import { staggerContainer, staggerItem } from '../../lib/animations';

const FEATURES = [
  { icon: ShieldCheck, title: 'Chất Lượng Chính Hãng', desc: 'Cam kết 100% sản phẩm nhập khẩu chính ngạch từ Yonex, Victor, Li-Ning...' },
  { icon: Zap, title: 'Công Nghệ Tiên Tiến', desc: 'Luôn cập nhật những mẫu vợt mới nhất với công nghệ carbon fiber đỉnh cao.' },
  { icon: Trophy, title: 'Phục Vụ Chuyên Nghiệp', desc: 'Đội ngũ tư vấn là những người chơi cầu lông lâu năm, hiểu rõ từng cây vợt.' },
  { icon: Heart, title: 'Cộng Đồng Đam Mê', desc: 'Không chỉ là cửa hàng, chúng tôi là nơi kết nối những người yêu cầu lông.' },
];

export default function AboutSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Content */}
          <MotionWrapper>
            <span className="inline-block text-sm font-semibold text-brand-600 bg-brand-50 px-4 py-1.5 rounded-full mb-4">
              🏅 Về chúng tôi
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-6 leading-tight">
              Đồng Hành Cùng <span className="gradient-text">Đam Mê</span> Của Bạn
            </h2>
            <p className="text-slate-500 text-lg leading-relaxed mb-8">
              Tại AMxStore, chúng tôi hiểu rằng một cây vợt không chỉ là dụng cụ thi đấu, mà còn là người bạn đồng hành trong từng trận đấu. Sứ mệnh của chúng tôi là mang đến những sản phẩm tốt nhất để bạn tự tin tỏa sáng trên sân đấu.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {FEATURES.map((f, i) => (
                <div key={i} className="flex gap-4">
                  <div className="shrink-0 w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center">
                    <f.icon className="w-5 h-5 text-brand-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 mb-1">{f.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </MotionWrapper>

          {/* Right: Decorative Image/Box */}
          <div className="relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="aspect-square bg-gradient-to-br from-brand-100 to-indigo-100 rounded-[2rem] overflow-hidden shadow-2xl shadow-brand-100 flex items-center justify-center p-10"
            >
              <div className="absolute inset-0 bg-mesh opacity-30" />
              <div className="relative z-10 text-8xl">🏸</div>
              
              {/* Floating badges */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-10 right-10 bg-white p-4 rounded-2xl shadow-xl border border-slate-50 flex items-center gap-3"
              >
                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-emerald-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">Top Rated</p>
                  <p className="text-[10px] text-slate-400">Store 2024</p>
                </div>
              </motion.div>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                className="absolute bottom-10 left-10 bg-white p-4 rounded-2xl shadow-xl border border-slate-50 flex items-center gap-3"
              >
                <div className="w-8 h-8 bg-brand-100 rounded-lg flex items-center justify-center">
                  <Heart className="w-4 h-4 text-brand-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">10,000+</p>
                  <p className="text-[10px] text-slate-400">Happy Customers</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
