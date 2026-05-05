import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { BarChart3, Package, Users, ShoppingBag, Tag, Star, Shield, ArrowLeft } from 'lucide-react';
import AdminOverview from './admin/AdminOverview';
import AdminOrders from './admin/AdminOrders';
import AdminProducts from './admin/AdminProducts';
import AdminUsers from './admin/AdminUsers';
import AdminVouchers from './admin/AdminVouchers';
import AdminReviews from './admin/AdminReviews';

const sidebarItems = [
  { path: '/admin', icon: BarChart3, label: 'Tổng quan', end: true, badge: null },
  { path: '/admin/orders', icon: ShoppingBag, label: 'Đơn hàng', end: false, badge: null },
  { path: '/admin/products', icon: Package, label: 'Sản phẩm', end: false, badge: null },
  { path: '/admin/users', icon: Users, label: 'Người dùng', end: false, badge: null },
  { path: '/admin/vouchers', icon: Tag, label: 'Voucher', end: false, badge: null },
  { path: '/admin/reviews', icon: Star, label: 'Đánh giá', end: false, badge: null },
];

export default function AdminDashboard() {
  const location = useLocation();

  return (
    <div className="flex gap-0 -mx-4 sm:-mx-6 lg:-mx-8 -my-8 min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-60 bg-white border-r shrink-0 flex flex-col">
        {/* Sidebar header */}
        <div className="p-5 border-b">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 leading-tight">Admin Panel</h2>
              <p className="text-xs text-gray-400">AMxStore Dashboard</p>
            </div>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 p-3 space-y-1">
          {sidebarItems.map(item => {
            const isActive = item.end
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Back to store */}
        <div className="p-3 border-t">
          <Link
            to="/products"
            className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-gray-500 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Về trang chủ
          </Link>
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 bg-gray-50 overflow-auto">
        <div className="p-6 lg:p-8">
          <Routes>
            <Route index element={<AdminOverview />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="vouchers" element={<AdminVouchers />} />
            <Route path="reviews" element={<AdminReviews />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
