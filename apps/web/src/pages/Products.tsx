import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function Products() {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    api.get('/products').then((res) => {
      setProducts(res.data);
    });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900">Khám Phá Vợt Cầu Lông</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <Link to={`/products/${product._id}`} key={product._id} className="group flex flex-col bg-white rounded-2xl shadow-sm border hover:shadow-xl transition-all duration-300 overflow-hidden">
            <div className="aspect-square bg-gray-100 overflow-hidden">
              <img 
                src={product.image_url || 'https://via.placeholder.com/400?text=Vợt+Cầu+Lông'} 
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5 flex flex-col flex-1">
              <h3 className="font-semibold text-lg text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                {product.name}
              </h3>
              <p className="text-gray-500 text-sm mt-1">{product.brand || 'Babolat / Yonex'}</p>
              <div className="mt-auto pt-4 flex items-center justify-between">
                <span className="font-bold text-xl text-blue-600">
                  {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.price)}
                </span>
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-md">{product.weight || '3U'}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
