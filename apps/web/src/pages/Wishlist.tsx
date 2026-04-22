import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const [wishlist, setWishlist] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/wishlist').then(res => { setWishlist(res.data); setLoading(false); });
  }, []);

  const handleToggle = async (productId: string) => {
    await api.post(`/wishlist/toggle/${productId}`);
    const res = await api.get('/wishlist');
    setWishlist(res.data);
  };

  if (loading) return <div className="animate-pulse"><div className="h-8 bg-gray-200 rounded w-1/3 mb-6" /><div className="grid grid-cols-3 gap-6">{[1,2,3].map(i => <div key={i} className="h-64 bg-gray-200 rounded-2xl" />)}</div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Heart className="w-6 h-6 text-red-500 fill-red-500" />
        <h1 className="text-3xl font-bold text-gray-900">Yêu thích</h1>
        <span className="text-gray-500">({wishlist?.products?.length || 0} sản phẩm)</span>
      </div>
      {(!wishlist?.products || wishlist.products.length === 0) ? (
        <div className="text-center py-20 text-gray-400">Bạn chưa có sản phẩm yêu thích nào</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.products.map((product: any) => (
            <ProductCard key={product._id} product={product} onAddToWishlist={handleToggle} isWishlisted={true} />
          ))}
        </div>
      )}
    </div>
  );
}
