import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Send, MessageCircle } from 'lucide-react';
import MotionWrapper from '../MotionWrapper';

export default function ContactSection() {
  return (
    <section className="py-20 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <MotionWrapper className="text-center mb-16">
          <span className="inline-block text-sm font-semibold text-brand-600 bg-brand-50 px-4 py-1.5 rounded-full mb-4">
            📞 Liên hệ
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
            Kết Nối Với <span className="gradient-text">Chúng Tôi</span>
          </h2>
          <p className="text-slate-500 max-w-xl mx-auto">
            Bạn có câu hỏi hay cần tư vấn? Đừng ngần ngại liên hệ với đội ngũ hỗ trợ 24/7 của AMxStore.
          </p>
        </MotionWrapper>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Info cards */}
          <div className="space-y-4">
            {[
              { icon: MapPin, title: 'Địa chỉ', value: '123 Nguyễn Văn Linh, Quận 7, TP.HCM', color: 'bg-brand-50 text-brand-600' },
              { icon: Phone, title: 'Hotline', value: '0909 123 456', color: 'bg-emerald-50 text-emerald-600' },
              { icon: Mail, title: 'Email', value: 'contact@amxstore.vn', color: 'bg-cyan-50 text-cyan-600' },
            ].map((item, i) => (
              <MotionWrapper key={i} delay={i * 0.1}>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 flex items-center gap-5 hover:shadow-lg transition-all group">
                  <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-0.5">{item.title}</p>
                    <p className="text-sm font-bold text-slate-800">{item.value}</p>
                  </div>
                </div>
              </MotionWrapper>
            ))}

            <MotionWrapper delay={0.3}>
              <div className="bg-gradient-to-br from-brand-600 to-indigo-700 p-8 rounded-2xl text-white relative overflow-hidden">
                <MessageCircle className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10" />
                <h4 className="text-lg font-bold mb-2">Hỗ trợ trực tuyến</h4>
                <p className="text-white/80 text-sm mb-6 leading-relaxed">
                  Trò chuyện trực tiếp với nhân viên tư vấn qua Zalo hoặc Messenger để được phản hồi nhanh nhất.
                </p>
                <button className="bg-white text-brand-600 px-6 py-3 rounded-xl font-bold text-xs hover:bg-brand-50 transition">
                  Chat ngay
                </button>
              </div>
            </MotionWrapper>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-2">
            <MotionWrapper delay={0.2}>
              <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-100 shadow-sm">
                <form className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Họ và tên</label>
                      <input type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition" placeholder="Nguyễn Văn A" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-slate-700">Email</label>
                      <input type="email" className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition" placeholder="your@email.com" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Chủ đề</label>
                    <input type="text" className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition" placeholder="Cần tư vấn chọn vợt" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">Lời nhắn</label>
                    <textarea rows={4} className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition resize-none" placeholder="Hãy viết yêu cầu của bạn ở đây..."></textarea>
                  </div>
                  <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-sm hover:bg-slate-800 transition flex items-center justify-center gap-2 shadow-lg">
                    <Send className="w-4 h-4" />
                    Gửi tin nhắn
                  </button>
                </form>
              </div>
            </MotionWrapper>
          </div>
        </div>
      </div>
    </section>
  );
}
