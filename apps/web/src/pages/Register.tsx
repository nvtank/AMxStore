import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import api from '../api/axios';
import { toast } from '../store/useToastStore';
import logoImg from '../assets/logo.png';

export default function Register() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data: any) => {
    try {
      await api.post('/auth/register', data);
      toast.success('Đăng ký thành công! Hãy đăng nhập nhé 🎉');
      navigate('/login');
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Đăng ký thất bại');
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-mesh pointer-events-none" />
      <motion.div animate={{ x: [0, 25, 0], y: [0, -15, 0] }} transition={{ duration: 12, repeat: Infinity }} className="absolute top-10 right-[15%] w-80 h-80 bg-brand-500/10 rounded-full blur-3xl" />
      <motion.div animate={{ x: [0, -20, 0], y: [0, 25, 0] }} transition={{ duration: 15, repeat: Infinity }} className="absolute bottom-10 left-[15%] w-[450px] h-[450px] bg-cyan-500/8 rounded-full blur-3xl" />

      {/* Left panel - form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <img src={logoImg} alt="AMxStore" className="w-10 h-10 object-contain" />
            <span className="text-xl font-bold gradient-text">AMxStore</span>
          </div>

          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Tham gia ngay! 🚀</h1>
          <p className="text-slate-500 mb-8">Tạo tài khoản để trải nghiệm dịch vụ tốt nhất</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Họ và tên</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  {...register('name', { required: true })}
                  type="text"
                  className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                  placeholder="Nguyễn Văn A"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  {...register('email', { required: true })}
                  type="email"
                  className="w-full border border-slate-200 rounded-xl pl-11 pr-4 py-3.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mật khẩu</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  {...register('password', { required: true, minLength: 6 })}
                  type={showPassword ? 'text' : 'password'}
                  className="w-full border border-slate-200 rounded-xl pl-11 pr-12 py-3.5 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                  placeholder="•••••••• (ít nhất 6 ký tự)"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition">
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="w-full bg-gradient-to-r from-brand-500 to-brand-700 text-white py-4 rounded-xl font-bold text-sm hover:opacity-90 transition flex items-center justify-center gap-2 shadow-lg shadow-brand-200 disabled:opacity-60"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Đăng ký tài khoản <ArrowRight className="w-4 h-4" /></>
              )}
            </motion.button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-8">
            Đã có tài khoản?{' '}
            <Link to="/login" className="text-brand-600 font-semibold hover:text-brand-700 transition">
              Đăng nhập ngay
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Right panel - decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 p-16 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px]" />
        <motion.div animate={{ y: [0, -30, 0] }} transition={{ duration: 9, repeat: Infinity }} className="absolute bottom-20 left-20 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl" />

        <div className="relative z-10 text-right">
          <div className="flex items-center justify-end gap-3 mb-20">
            <span className="text-2xl font-bold text-white">AMxStore</span>
            <img src={logoImg} alt="AMxStore" className="w-12 h-12 object-contain" />
          </div>
          <h2 className="text-4xl font-extrabold text-white leading-tight mb-6">
            Bắt Đầu Hành Trình
            <span className="block bg-gradient-to-l from-brand-400 to-cyan-400 bg-clip-text text-transparent mt-2">
              Chinh Phục Sân Đấu
            </span>
          </h2>
          <div className="flex justify-end">
            <p className="text-slate-400 text-lg leading-relaxed max-w-md">
              Hàng ngàn sản phẩm chất lượng đang chờ đón bạn. Đăng ký để không bỏ lỡ những ưu đãi hấp dẫn nhất.
            </p>
          </div>
        </div>
        <p className="text-slate-500 text-sm relative z-10 text-right">© 2026 AMxStore Badminton</p>
      </div>
    </div>
  );
}
