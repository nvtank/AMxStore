import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import api from '../api/axios';
import { useAuthStore } from '../store/useAuthStore';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [adding, setAdding] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/products/${id}`).then((res) => {
      setProduct(res.data);
    });
  }, [id]);

  const addToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      setAdding(true);
      await api.post('/cart/add', { productId: id, quantity: 1 });
      alert('Đã thêm sản phẩm vào giỏ hàng!');
    } catch (e) {
      alert('Có lỗi xảy ra!');
    } finally {
      setAdding(false);
    }
  };

  if (!product) return <div className="animate-pulse flex space-x-4">Đang tải...</div>;

  return (
    <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-2">
        <div className="bg-gray-50 p-8 flex items-center justify-center">
          <img 
            src={product.image_url || 'https://via.placeholder.com/600?text=Image'} 
            alt={product.name}
            className="max-w-full h-auto drop-shadow-2xl mix-blend-multiply"
          />
        </div>
        <div className="p-8 md:p-12 flex flex-col justify-center">
          <div className="text-sm font-semibold text-blue-600 tracking-wider uppercase mb-2">
            {product.brand || 'Dòng Vợt Cao Cấp'}
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 mb-4">{product.name}</h1>
          <p className="text-3xl font-bold text-gray-900 mb-8">
            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
          </p>

          <div className="space-y-4 text-gray-600 text-sm mb-8">
            <h3 className="font-semibold text-gray-900 text-base">Thông số kỹ thuật</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="block text-gray-500">Trọng lượng</span>
                <span className="font-semibold text-gray-900">{product.weight || 'Chưa cập nhật'}</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="block text-gray-500">Kích thước cán</span>
                <span className="font-semibold text-gray-900">{product.grip_size || 'Chưa cập nhật'}</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="block text-gray-500">Điểm cân bằng</span>
                <span className="font-semibold text-gray-900">{product.balance_point || 'Chưa cập nhật'}</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="block text-gray-500">Độ cứng đũa</span>
                <span className="font-semibold text-gray-900">{product.shaft_flexibility || 'Chưa cập nhật'}</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-lg border">
                <span className="block text-gray-500">Mức căng tối đa</span>
                <span className="font-semibold text-gray-900">{product.max_tension ? `${product.max_tension} lbs` : 'Chưa cập nhật'}</span>
              </div>
            </div>
          </div>

          <button 
            onClick={addToCart}
            disabled={adding}
            className="mt-auto w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:bg-blue-300"
          >
            <ShoppingCart />
            {adding ? 'Đang thêm...' : 'Thêm vào giỏ hàng'}
          </button>
        </div>
      </div>
    </div>
  );
}
