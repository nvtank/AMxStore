import { useEffect, useState } from 'react';
import { Users, Shield, ShieldOff } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      toast.error('Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  const toggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'ADMIN' ? 'CUSTOMER' : 'ADMIN';
    if (!confirm(`Đổi quyền sang ${newRole}?`)) return;
    try {
      await api.patch(`/auth/users/${userId}/role`, { role: newRole });
      toast.success('Đã cập nhật quyền người dùng');
      fetchUsers();
    } catch {
      toast.error('Không thể cập nhật quyền');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Quản lý người dùng</h1>
        <div className="bg-white rounded-2xl border p-6 animate-pulse">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-4 py-3 border-b last:border-0">
              <div className="w-10 h-10 bg-gray-200 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-1/3" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-600" />
          Quản lý người dùng
        </h1>
        <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full font-medium">
          {users.length} người dùng
        </span>
      </div>

      <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-50 border-b text-sm text-gray-500 font-semibold">
              <th className="p-4">Người dùng</th>
              <th className="p-4">Email</th>
              <th className="p-4">Số điện thoại</th>
              <th className="p-4">Ngày đăng ký</th>
              <th className="p-4">Quyền</th>
              <th className="p-4">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b last:border-0 text-sm hover:bg-gray-50 transition">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0">
                      {(u.name || u.email)?.[0]?.toUpperCase()}
                    </div>
                    <span className="font-medium text-gray-900">{u.name || '—'}</span>
                  </div>
                </td>
                <td className="p-4 text-gray-600">{u.email}</td>
                <td className="p-4 text-gray-600">{u.phone || '—'}</td>
                <td className="p-4 text-gray-500 text-xs">
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString('vi-VN') : '—'}
                </td>
                <td className="p-4">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      u.role === 'ADMIN'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {u.role}
                  </span>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => toggleRole(u._id, u.role)}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition ${
                      u.role === 'ADMIN'
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                    }`}
                  >
                    {u.role === 'ADMIN' ? (
                      <><ShieldOff className="w-3 h-3" /> Hạ xuống</>
                    ) : (
                      <><Shield className="w-3 h-3" /> Nâng quyền</>
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <p className="text-gray-400 text-center py-12">Không có người dùng nào</p>
        )}
      </div>
    </div>
  );
}
