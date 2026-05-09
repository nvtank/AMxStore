import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import MotionWrapper from '../MotionWrapper';

const FAQS = [
  {
    q: 'Sản phẩm tại AMxStore có phải hàng chính hãng không?',
    a: '100% sản phẩm tại AMxStore là hàng chính hãng, nhập khẩu trực tiếp từ các thương hiệu. Mỗi sản phẩm đều có tem chống hàng giả và giấy bảo hành chính hãng.',
  },
  {
    q: 'Chính sách đổi trả như thế nào?',
    a: 'Bạn có thể đổi trả sản phẩm trong vòng 7 ngày kể từ ngày nhận hàng nếu sản phẩm bị lỗi hoặc không đúng mô tả. Sản phẩm cần còn nguyên tem, nhãn và bao bì.',
  },
  {
    q: 'Phí vận chuyển được tính như thế nào?',
    a: 'Miễn phí vận chuyển cho đơn hàng từ 2.000.000₫. Đơn hàng từ 500.000₫ phí ship 20.000₫. Dưới 500.000₫ phí ship 30.000₫. Giao hàng toàn quốc từ 2-5 ngày.',
  },
  {
    q: 'Tôi cần tư vấn chọn vợt phù hợp?',
    a: 'Đội ngũ tư vấn chuyên nghiệp của chúng tôi luôn sẵn sàng hỗ trợ bạn. Liên hệ hotline 0909 123 456 hoặc nhắn tin trực tiếp qua Fanpage để được tư vấn miễn phí.',
  },
  {
    q: 'Có hỗ trợ căng cước vợt không?',
    a: 'Có! Chúng tôi cung cấp dịch vụ căng cước chuyên nghiệp với máy căng điện tử chính xác đến 0.1 lbs. Đa dạng loại cước từ BG65, BG66, BG80 đến Aerobite.',
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <MotionWrapper className="text-center mb-14">
          <span className="inline-block text-sm font-semibold text-brand-600 bg-brand-50 px-4 py-1.5 rounded-full mb-4">
            ❓ FAQ
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
            Câu Hỏi <span className="gradient-text">Thường Gặp</span>
          </h2>
        </MotionWrapper>

        <div className="space-y-3">
          {FAQS.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <MotionWrapper key={i} delay={i * 0.05}>
                <div className={`bg-white rounded-2xl border transition-all duration-300 ${isOpen ? 'border-brand-200 shadow-lg shadow-brand-100/30' : 'border-slate-100 hover:border-slate-200'}`}>
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    className="w-full flex items-center justify-between px-6 py-5 text-left"
                  >
                    <span className={`text-sm font-semibold transition-colors ${isOpen ? 'text-brand-600' : 'text-slate-800'}`}>
                      {faq.q}
                    </span>
                    <motion.div
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="shrink-0 ml-4"
                    >
                      <ChevronDown className={`w-5 h-5 transition-colors ${isOpen ? 'text-brand-500' : 'text-slate-300'}`} />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-5 text-sm text-slate-500 leading-relaxed">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </MotionWrapper>
            );
          })}
        </div>
      </div>
    </section>
  );
}
