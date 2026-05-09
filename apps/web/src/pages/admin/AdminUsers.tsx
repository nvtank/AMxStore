import { useEffect, useState } from 'react';
import { Users, ShieldCheck, ShieldOff } from 'lucide-react';
import api from '../../api/axios';
import { toast } from '../../store/useToastStore';
 
export function AdminUsers() {
  const [users, setUsers]     = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => { fetchUsers(); }, []);
 
  const fetchUsers = async () => {
    try { const res = await api.get('/auth/users'); setUsers(res.data); }
    catch { toast.error('Không thể tải danh sách người dùng'); }
    finally { setLoading(false); }
  };
 
  const toggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'ADMIN' ? 'CUSTOMER' : 'ADMIN';
    if (!confirm(`Đổi quyền sang ${newRole}?`)) return;
    try {
      await api.patch(`/auth/users/${userId}/role`, { role: newRole });
      toast.success('Đã cập nhật quyền người dùng');
      fetchUsers();
    } catch { toast.error('Không thể cập nhật quyền'); }
  };
 
  if (loading) return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse space-y-3">
      {[1,2,3,4].map(i => <div key={i} className="h-12 bg-slate-100 rounded-xl" />)}
    </div>
  );
 
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-blue-600" />
        <h1 className="text-[15px] font-bold text-slate-800">Người dùng</h1>
        <span className="ml-1 px-2.5 py-0.5 bg-slate-100 text-slate-500 rounded-full text-[11px] font-semibold">
          {users.length}
        </span>
      </div>
 
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              {['Người dùng','Email','Điện thoại','Ngày đăng ký','Quyền','Hành động'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map(u => (
              <tr key={u._id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-400
                      flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0">
                      {(u.name || u.email)?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-[13px] font-semibold text-slate-800">{u.name || '—'}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-[13px] text-slate-500">{u.email}</td>
                <td className="px-4 py-3 text-[13px] text-slate-500">{u.phone || '—'}</td>
                <td className="px-4 py-3 text-[11px] text-slate-400">
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString('vi-VN') : '—'}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold
                    ${u.role === 'ADMIN'
                      ? 'bg-indigo-50 text-indigo-600'
                      : 'bg-blue-50 text-blue-600'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleRole(u._id, u.role)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors
                      ${u.role === 'ADMIN'
                        ? 'bg-red-50 text-red-500 hover:bg-red-100'
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}
                  >
                    {u.role === 'ADMIN'
                      ? <><ShieldOff className="w-3 h-3" /> Hạ xuống</>
                      : <><ShieldCheck className="w-3 h-3" /> Nâng quyền</>
                    }
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <p className="text-center text-slate-400 py-12 text-sm">Không có người dùng nào</p>
        )}
      </div>
    </div>
  );
}
 
export default AdminUsers;
 
