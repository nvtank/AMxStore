import { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import {
  LayoutGrid, ShoppingBag, Package, Users, Tag, Star,
  ChevronLeft, Store, LogOut,
} from 'lucide-react';
import AdminOverview from './admin/AdminOverview';
import AdminOrders from './admin/AdminOrders';
import AdminProducts from './admin/AdminProducts';
import AdminUsers from './admin/AdminUsers';
import AdminVouchers from './admin/AdminVouchers';
import AdminReviews from './admin/AdminReviews';
import logoImg from '../assets/logo.png';

const NAV_ITEMS = [
  { path: '/admin',          icon: LayoutGrid,  label: 'Tổng quan',      end: true  },
  { path: '/admin/orders',   icon: ShoppingBag, label: 'Đơn hàng',       end: false },
  { path: '/admin/products', icon: Package,     label: 'Sản phẩm',       end: false },
  { path: '/admin/users',    icon: Users,       label: 'Người dùng',     end: false },
  { path: '/admin/vouchers', icon: Tag,         label: 'Voucher',        end: false },
  { path: '/admin/reviews',  icon: Star,        label: 'Đánh giá',       end: false },
];

const PAGE_TITLES: Record<string, string> = {
  '/admin':          'Tổng quan hệ thống',
  '/admin/orders':   'Quản lý đơn hàng',
  '/admin/products': 'Quản lý sản phẩm',
  '/admin/users':    'Quản lý người dùng',
  '/admin/vouchers': 'Quản lý Voucher',
  '/admin/reviews':  'Quản lý đánh giá',
};

export default function AdminDashboard() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const currentTitle =
    Object.entries(PAGE_TITLES)
      .reverse()
      .find(([key]) => location.pathname.startsWith(key))?.[1] ?? 'Admin';

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-[Plus_Jakarta_Sans,sans-serif]">

      {/* ── SIDEBAR ── */}
      <aside
        className={`
          relative flex flex-col flex-shrink-0 bg-white border-r border-slate-200
          transition-[width] duration-300 ease-in-out overflow-hidden z-20
          ${collapsed ? 'w-16' : 'w-[220px]'}
        `}
      >
        {/* Header */}
        <div className="flex items-center gap-2.5 px-4 h-16 flex-shrink-0
          bg-gradient-to-br from-blue-700 to-blue-500 border-b border-blue-600">
          <div className="w-8 h-8 rounded-lg bg-white/20 border border-white/25
            flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img src={logoImg} alt="Logo" className="w-full h-full object-contain p-1" />
          </div>
          <div className={`overflow-hidden transition-[opacity,width] duration-200 whitespace-nowrap
            ${collapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'}`}>
            <p className="text-[13px] font-bold text-white leading-tight">Admin Panel</p>
            <p className="text-[11px] text-blue-200">AMxStore Dashboard</p>
          </div>
        </div>

        {/* Toggle button */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="absolute top-[22px] -right-3 w-6 h-6 rounded-full
            bg-white border border-slate-200 shadow-sm
            flex items-center justify-center z-30
            hover:bg-blue-50 transition-colors"
        >
          <ChevronLeft
            className={`w-3 h-3 text-slate-400 transition-transform duration-300
              ${collapsed ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto overflow-x-hidden">
          {NAV_ITEMS.map(item => {
            const isActive = item.end
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={collapsed ? item.label : undefined}
                className={`
                  flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px]
                  font-medium transition-all duration-150 whitespace-nowrap group
                  ${isActive
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md shadow-blue-200'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'}
                `}
              >
                <item.icon className="w-[17px] h-[17px] flex-shrink-0" />
                <span className={`overflow-hidden transition-[opacity,width] duration-200
                  ${collapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-2 border-t border-slate-100">
          <Link
            to="/products"
            title={collapsed ? 'Về cửa hàng' : undefined}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px]
              font-medium text-slate-400 hover:text-slate-700 hover:bg-slate-50
              transition-all whitespace-nowrap"
          >
            <Store className="w-[17px] h-[17px] flex-shrink-0" />
            <span className={`overflow-hidden transition-[opacity,width] duration-200
              ${collapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
              Về cửa hàng
            </span>
          </Link>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Topbar */}
        <header className="h-16 flex items-center px-6 gap-4 flex-shrink-0
          bg-white border-b border-slate-200">
          <h1 className="text-[15px] font-bold text-slate-800">{currentTitle}</h1>
          <div className="ml-auto flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-400
              flex items-center justify-center overflow-hidden">
              <img src={logoImg} alt="Logo" className="w-full h-full object-cover bg-white" />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Routes>
            <Route index          element={<AdminOverview  />} />
            <Route path="orders"  element={<AdminOrders   />} />
            <Route path="products"element={<AdminProducts />} />
            <Route path="users"   element={<AdminUsers    />} />
            <Route path="vouchers"element={<AdminVouchers />} />
            <Route path="reviews" element={<AdminReviews  />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}