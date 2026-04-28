import { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { BarChart3, Package, Users, ShoppingBag, Tag, Star, Settings, FileText } from 'lucide-react';
import AdminOverview from './admin/AdminOverview';
import AdminOrders from './admin/AdminOrders';
import AdminProducts from './admin/AdminProducts';
import AdminUsers from './admin/AdminUsers';
import AdminVouchers from './admin/AdminVouchers';
import AdminReviews from './admin/AdminReviews';

const sidebarItems = [
  { path: '/admin', icon: BarChart3, label: 'Tổng quan', end: true },
  { path: '/admin/orders', icon: ShoppingBag, label: 'Đơn hàng' },
  { path: '/admin/products', icon: Package, label: 'Sản phẩm' },
  { path: '/admin/users', icon: Users, label: 'Người dùng' },
  { path: '/admin/vouchers', icon: Tag, label: 'Voucher' },
  { path: '/admin/reviews', icon: Star, label: 'Đánh giá' },
];

export default function AdminDashboard() {
  const location = useLocation();

  return (
    <div className="flex gap-6 -mx-4 sm:-mx-6 lg:-mx-8 -my-8 min-h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r shrink-0 p-4">
        <h2 className="text-lg font-bold text-gray-900 px-3 mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5" /> Admin Panel
        </h2>
        <nav className="space-y-1">
          {sidebarItems.map(item => {
            const isActive = item.end
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Content */}
      <main className="flex-1 py-8 pr-4 sm:pr-6 lg:pr-8 overflow-auto">
        <Routes>
          <Route index element={<AdminOverview />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="vouchers" element={<AdminVouchers />} />
          <Route path="reviews" element={<AdminReviews />} />
        </Routes>
      </main>
    </div>
  );
}
