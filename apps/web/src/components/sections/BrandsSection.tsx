import { motion } from 'motion/react';
import MotionWrapper from '../MotionWrapper';

const BRANDS = [
  'YONEX', 'VICTOR', 'LI-NING', 'MIZUNO', 'APACS',
  'LINING', 'KAWASAKI', 'FLEET', 'FORZA', 'ADIDAS',
];

export default function BrandsSection() {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <MotionWrapper className="text-center mb-10">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-2">Đối tác thương hiệu</p>
          <h2 className="text-2xl font-bold text-slate-800">Thương Hiệu Hàng Đầu Thế Giới</h2>
        </MotionWrapper>

        {/* Infinite scroll marquee */}
        <div className="relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-white to-transparent z-10" />
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-white to-transparent z-10" />

          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            className="flex items-center gap-12 whitespace-nowrap"
          >
            {[...BRANDS, ...BRANDS].map((brand, i) => (
              <div
                key={`${brand}-${i}`}
                className="flex items-center justify-center min-w-[160px] h-20 bg-slate-50 rounded-2xl border border-slate-100 px-8 hover:border-brand-200 hover:shadow-md transition-all duration-300 group cursor-pointer"
              >
                <span className="text-lg font-extrabold text-slate-300 group-hover:text-brand-500 transition-colors tracking-wider">
                  {brand}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
