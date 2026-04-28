import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);

  // Note: needs admin endpoint. For now use placeholder.
  useEffect(() => {
    // TODO: Create admin/users endpoint
    setUsers([]);
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Quản lý người dùng</h1>
      <div className="bg-white rounded-2xl border p-6">
        <p className="text-gray-500 text-center py-8">Tính năng đang được phát triển...</p>
      </div>
    </div>
  );
}
