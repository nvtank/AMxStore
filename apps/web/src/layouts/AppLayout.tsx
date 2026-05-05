import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { ShoppingCart, User as UserIcon, LogOut, Settings, Heart } from 'lucide-react';
import ToastContainer from '../components/ToastContainer';

export default function AppLayout() {
  const { user, logout } = useAuthStore();
  const { itemCount, fetchCartCount } = useCartStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchCartCount();
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo + Links */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-black text-sm">A</span>
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent hidden sm:block">
                AMxStore
              </span>
            </Link>
            <div className="hidden md:flex items-center gap-6">
              <Link
                to="/products"
                className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors relative group"
              >
                Sản phẩm
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 group-hover:w-full transition-all duration-300" />
              </Link>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1">
            {user ? (
              <>
                {user.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                    title="Admin Dashboard"
                  >
                    <Settings className="w-5 h-5" />
                  </Link>
                )}

                {/* Wishlist */}
                <Link
                  to="/wishlist"
                  className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Yêu thích"
                >
                  <Heart className="w-5 h-5" />
                </Link>

                {/* Cart with badge */}
                <Link
                  to="/cart"
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all relative"
                  title="Giỏ hàng"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {itemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {itemCount > 9 ? '9+' : itemCount}
                    </span>
                  )}
                </Link>

                {/* Profile */}
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-all ml-1"
                >
                  <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <UserIcon className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm font-medium hidden sm:block max-w-[120px] truncate">
                    {user.name || user.email}
                  </span>
                </Link>

                {/* Logout */}
                <button
                  onClick={handleLogout}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                  title="Đăng xuất"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-sm font-medium text-blue-600 hover:text-blue-700 px-3 py-2 rounded-xl hover:bg-blue-50 transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 rounded-xl hover:opacity-90 transition shadow-md shadow-blue-200"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t py-10 mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-black text-sm">A</span>
                </div>
                <span className="text-lg font-bold text-gray-900">AMxStore</span>
              </div>
              <p className="text-sm text-gray-500">Cửa hàng vợt cầu lông chất lượng cao hàng đầu Việt Nam.</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Liên kết nhanh</h4>
              <div className="space-y-2">
                <Link to="/products" className="block text-sm text-gray-500 hover:text-blue-600 transition">Sản phẩm</Link>
                <Link to="/cart" className="block text-sm text-gray-500 hover:text-blue-600 transition">Giỏ hàng</Link>
                <Link to="/profile" className="block text-sm text-gray-500 hover:text-blue-600 transition">Tài khoản</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Liên hệ</h4>
              <p className="text-sm text-gray-500">📧 contact@amxstore.vn</p>
              <p className="text-sm text-gray-500 mt-1">📞 0909 123 456</p>
            </div>
          </div>
          <div className="border-t pt-6 text-center text-sm text-gray-400">
            © 2026 AMxStore Badminton. Đã đăng ký bản quyền.
          </div>
        </div>
      </footer>

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  );
}
