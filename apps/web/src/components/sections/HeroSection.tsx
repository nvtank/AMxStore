import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap } from 'lucide-react';
import { fadeInUp, staggerContainer, staggerItem } from '../../lib/animations';

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 -mx-4 sm:-mx-6 lg:-mx-8 -mt-8 px-4 sm:px-6 lg:px-8">
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-20 left-[10%] w-72 h-72 bg-brand-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-10 right-[15%] w-96 h-96 bg-cyan-500/15 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ x: [0, 15, 0], y: [0, 15, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-3xl"
        />
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:60px_60px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10 py-20 sm:py-28 lg:py-36">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="text-center max-w-4xl mx-auto"
        >
          {/* Badge */}
          <motion.div variants={staggerItem} className="mb-6">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/10 rounded-full text-sm text-cyan-300 font-medium">
              <Zap className="w-4 h-4" />
              Vợt cầu lông chính hãng #1 Việt Nam
            </span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            variants={staggerItem}
            className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-tight mb-6"
          >
            Nâng Tầm
            <span className="block mt-2 bg-gradient-to-r from-brand-400 via-cyan-400 to-brand-300 bg-clip-text text-transparent">
              Cú Đánh Hoàn Hảo
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={staggerItem}
            className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Khám phá bộ sưu tập vợt cầu lông cao cấp từ các thương hiệu hàng đầu thế giới.
            Công nghệ tiên tiến, thiết kế đỉnh cao.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={staggerItem} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/products"
              className="group flex items-center gap-2 bg-gradient-to-r from-brand-500 to-brand-600 text-white px-8 py-4 rounded-2xl font-bold text-base hover:opacity-90 transition shadow-xl shadow-brand-500/30 hover:shadow-brand-500/50"
            >
              Khám phá ngay
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/products?is_hot=true"
              className="flex items-center gap-2 text-white/80 hover:text-white px-8 py-4 rounded-2xl font-medium text-base border border-white/20 hover:bg-white/10 transition backdrop-blur-sm"
            >
              🔥 Sản phẩm Hot
            </Link>
          </motion.div>

          {/* Stats mini */}
          <motion.div
            variants={staggerItem}
            className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto"
          >
            {[
              { value: '500+', label: 'Sản phẩm' },
              { value: '10K+', label: 'Khách hàng' },
              { value: '5★', label: 'Đánh giá' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl sm:text-3xl font-extrabold text-white">{stat.value}</p>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-slate-50 to-transparent" />
    </section>
  );
}
