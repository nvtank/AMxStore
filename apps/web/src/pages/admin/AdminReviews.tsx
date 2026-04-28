import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  // TODO: Add admin endpoint to list all reviews
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Quản lý đánh giá</h1>
      <div className="bg-white rounded-2xl border p-6">
        <p className="text-gray-500 text-center py-8">Tính năng đang được phát triển...</p>
      </div>
    </div>
  );
}
