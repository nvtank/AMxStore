import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import {
  ShoppingCart, User as UserIcon, LogOut, Settings, Heart,
  Menu, X, Search, ChevronRight, MapPin, Phone, Mail,
  Globe, MessageCircle, Play,
} from 'lucide-react';
import ToastContainer from '../components/ToastContainer';
import logoImg from '../assets/logo.png';

const NAV_LINKS = [
  { to: '/', label: 'Trang chủ' },
  { to: '/products', label: 'Sản phẩm' },
];

export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const { itemCount, fetchCartCount } = useCartStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (user) fetchCartCount();
  }, [user]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* ───── NAVBAR ───── */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-white/80 backdrop-blur-xl shadow-lg shadow-slate-200/50 border-b border-slate-200/50'
            : 'bg-white/50 backdrop-blur-md'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <motion.img
              src={logoImg}
              alt="AMxStore"
              className="w-9 h-9 object-contain"
              whileHover={{ rotate: 10, scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 300 }}
            />
            <span className="text-lg font-bold gradient-text hidden sm:block">
              AMxStore
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => {
              const isActive = location.pathname === link.to ||
                (link.to === '/products' && location.pathname.startsWith('/products'));
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative px-4 py-2 text-sm font-medium rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'text-brand-600 bg-brand-50'
                      : 'text-slate-600 hover:text-brand-600 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-brand-500 rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {user ? (
              <>
                {user.role === 'ADMIN' && (
                  <Link to="/admin" className="p-2.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all" title="Admin">
                    <Settings className="w-5 h-5" />
                  </Link>
                )}
                <Link to="/wishlist" className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="Yêu thích">
                  <Heart className="w-5 h-5" />
                </Link>
                <Link to="/cart" className="p-2.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all relative" title="Giỏ hàng">
                  <ShoppingCart className="w-5 h-5" />
                  <AnimatePresence>
                    {itemCount > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-gradient-to-r from-brand-500 to-cyan-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1"
                      >
                        {itemCount > 9 ? '9+' : itemCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
                <Link to="/profile" className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded-xl transition-all ml-1">
                  <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md shadow-brand-200">
                    <UserIcon className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-medium text-slate-700 hidden sm:block max-w-[100px] truncate">
                    {user.name || user.email}
                  </span>
                </Link>
                <button onClick={handleLogout} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all" title="Đăng xuất">
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="text-sm font-medium text-brand-600 hover:text-brand-700 px-4 py-2 rounded-xl hover:bg-brand-50 transition">
                  Đăng nhập
                </Link>
                <Link to="/register" className="text-sm font-semibold text-white bg-gradient-to-r from-brand-500 to-brand-700 px-5 py-2.5 rounded-xl hover:opacity-90 transition shadow-md shadow-brand-200">
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2.5 text-slate-500 hover:bg-slate-100 rounded-xl transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-xl overflow-hidden"
            >
              <div className="px-4 py-4 space-y-1">
                {NAV_LINKS.map(link => (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition ${
                      location.pathname === link.to
                        ? 'bg-brand-50 text-brand-600'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {link.label}
                    <ChevronRight className="w-4 h-4 text-slate-300" />
                  </Link>
                ))}
                {!user && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <Link to="/login" className="block text-center text-sm font-medium text-brand-600 py-3 rounded-xl border border-brand-200 hover:bg-brand-50 transition">
                      Đăng nhập
                    </Link>
                    <Link to="/register" className="block text-center text-sm font-semibold text-white bg-gradient-to-r from-brand-500 to-brand-700 py-3 rounded-xl shadow-md">
                      Đăng ký
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Spacer for fixed nav */}
      <div className="h-16" />

      {/* ───── MAIN CONTENT ───── */}
      <main className="flex-1 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Outlet />
        </div>
      </main>

      {/* ───── FOOTER ───── */}
      <footer className="relative mt-auto bg-slate-900 text-slate-300 overflow-hidden">
        {/* Gradient separator */}
        <div className="h-1 bg-gradient-to-r from-brand-500 via-cyan-400 to-brand-600" />

        {/* Floating glow effects */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <img src={logoImg} alt="AMxStore" className="w-10 h-10 object-contain" />
                <span className="text-xl font-bold text-white">AMxStore</span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                Cửa hàng vợt cầu lông chính hãng hàng đầu Việt Nam. Đa dạng thương hiệu, giá tốt nhất thị trường.
              </p>
              <div className="flex items-center gap-3">
                {[Globe, MessageCircle, Play].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 bg-slate-800 hover:bg-brand-600 rounded-xl flex items-center justify-center transition-all duration-200 hover:shadow-lg hover:shadow-brand-500/20">
                    <Icon className="w-4.5 h-4.5 text-slate-400 hover:text-white transition-colors" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Liên kết</h4>
              <div className="space-y-3">
                {[
                  { to: '/', label: 'Trang chủ' },
                  { to: '/products', label: 'Sản phẩm' },
                  { to: '/cart', label: 'Giỏ hàng' },
                  { to: '/profile', label: 'Tài khoản' },
                ].map(link => (
                  <Link key={link.to} to={link.to} className="block text-sm text-slate-400 hover:text-cyan-400 transition-colors duration-200">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Hỗ trợ</h4>
              <div className="space-y-3">
                {['Hướng dẫn mua hàng', 'Chính sách đổi trả', 'Chính sách bảo hành', 'Điều khoản dịch vụ'].map(item => (
                  <a key={item} href="#" className="block text-sm text-slate-400 hover:text-cyan-400 transition-colors duration-200">
                    {item}
                  </a>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Liên hệ</h4>
              <div className="space-y-3">
                <p className="flex items-start gap-2.5 text-sm text-slate-400">
                  <MapPin className="w-4 h-4 text-brand-400 mt-0.5 shrink-0" />
                  123 Nguyễn Văn Linh, Quận 7, TP.HCM
                </p>
                <p className="flex items-center gap-2.5 text-sm text-slate-400">
                  <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                  0909 123 456
                </p>
                <p className="flex items-center gap-2.5 text-sm text-slate-400">
                  <Mail className="w-4 h-4 text-brand-400 shrink-0" />
                  contact@amxstore.vn
                </p>
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-500">
              © 2026 AMxStore Badminton. Đã đăng ký bản quyền.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <a href="#" className="hover:text-slate-300 transition">Chính sách bảo mật</a>
              <span>·</span>
              <a href="#" className="hover:text-slate-300 transition">Điều khoản</a>
            </div>
          </div>
        </div>
      </footer>

      <ToastContainer />
    </div>
  );
}
