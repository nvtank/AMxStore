import { useState } from 'react';
import { motion } from 'motion/react';
import { Send } from 'lucide-react';
import MotionWrapper from '../MotionWrapper';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { setSubmitted(true); setEmail(''); }
  };

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:50px_50px]" />

      {/* Floating orbs */}
      <motion.div
        animate={{ x: [0, 20, 0], y: [0, -15, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-10 left-[10%] w-40 h-40 bg-cyan-400/20 rounded-full blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -15, 0], y: [0, 20, 0] }}
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute bottom-10 right-[15%] w-56 h-56 bg-purple-400/15 rounded-full blur-3xl"
      />

      <div className="max-w-2xl mx-auto px-4 text-center relative z-10">
        <MotionWrapper>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Nhận Ưu Đãi Độc Quyền
          </h2>
          <p className="text-brand-200 mb-8 text-lg">
            Đăng ký nhận thông tin khuyến mãi, sản phẩm mới và mã giảm giá hấp dẫn
          </p>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6"
            >
              <p className="text-white text-lg font-semibold">🎉 Cảm ơn bạn đã đăng ký!</p>
              <p className="text-brand-200 text-sm mt-2">Chúng tôi sẽ gửi ưu đãi đến email của bạn sớm nhất</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Nhập email của bạn..."
                required
                className="flex-1 px-6 py-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder:text-brand-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent transition text-sm"
              />
              <button
                type="submit"
                className="flex items-center justify-center gap-2 bg-white text-brand-700 px-8 py-4 rounded-2xl font-bold text-sm hover:bg-brand-50 transition shadow-xl shadow-brand-900/30"
              >
                <Send className="w-4 h-4" />
                Đăng ký
              </button>
            </form>
          )}
        </MotionWrapper>
      </div>
    </section>
  );
}
