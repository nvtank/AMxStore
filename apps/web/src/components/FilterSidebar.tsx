import { useEffect, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import api from '../api/axios';

interface FilterSidebarProps {
  filters: any;
  onFilterChange: (filters: any) => void;
}

export default function FilterSidebar({ filters, onFilterChange }: FilterSidebarProps) {
  const [categories, setCategories] = useState<any[]>([]);
  const [priceRange, setPriceRange] = useState({ min: filters.minPrice || '', max: filters.maxPrice || '' });
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    Array.isArray(filters.brand) ? filters.brand : filters.brand ? [filters.brand] : []
  );

  const brands = ['Yonex', 'Victor', 'Lining', 'Mizuno', 'Apacs', 'Kawasaki', 'Babolat'];

  useEffect(() => {
    api.get('/categories').then(res => setCategories(res.data));
  }, []);

  const handleBrandToggle = (brand: string) => {
    const updated = selectedBrands.includes(brand)
      ? selectedBrands.filter(b => b !== brand)
      : [...selectedBrands, brand];
    setSelectedBrands(updated);
    onFilterChange({ ...filters, brand: updated, page: 1 });
  };

  const handlePriceApply = () => {
    onFilterChange({
      ...filters,
      minPrice: priceRange.min ? Number(priceRange.min) : undefined,
      maxPrice: priceRange.max ? Number(priceRange.max) : undefined,
      page: 1,
    });
  };

  const handleCategorySelect = (categoryId: string) => {
    onFilterChange({ ...filters, category: categoryId, page: 1 });
  };

  const handleClearAll = () => {
    setSelectedBrands([]);
    setPriceRange({ min: '', max: '' });
    onFilterChange({ page: 1, limit: 20 });
  };

  const hasActiveFilters = selectedBrands.length > 0 || priceRange.min || priceRange.max || filters.category;

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="bg-white rounded-2xl border shadow-sm p-5 space-y-6 sticky top-24">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-900">Bộ lọc</h3>
          {hasActiveFilters && (
            <button onClick={handleClearAll} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              <X className="w-3 h-3" /> Xoá bộ lọc
            </button>
          )}
        </div>

        {/* Category */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Danh mục</h4>
          <div className="space-y-1">
            <button
              onClick={() => onFilterChange({ ...filters, category: undefined, page: 1 })}
              className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition ${
                !filters.category ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Tất cả
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                onClick={() => handleCategorySelect(cat._id)}
                className={`block w-full text-left text-sm px-3 py-2 rounded-lg transition ${
                  filters.category === cat._id ? 'bg-blue-50 text-blue-600 font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Brand */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Thương hiệu</h4>
          <div className="space-y-2">
            {brands.map(brand => (
              <label key={brand} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => handleBrandToggle(brand)}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-600">{brand}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Khoảng giá</h4>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Từ"
              value={priceRange.min}
              onChange={(e) => setPriceRange(prev => ({ ...prev, min: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
            <span className="text-gray-400">-</span>
            <input
              type="number"
              placeholder="Đến"
              value={priceRange.max}
              onChange={(e) => setPriceRange(prev => ({ ...prev, max: e.target.value }))}
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <button
            onClick={handlePriceApply}
            className="w-full mt-2 bg-gray-100 text-gray-700 text-sm py-2 rounded-lg hover:bg-gray-200 transition font-medium"
          >
            Áp dụng
          </button>
        </div>

        {/* Sort */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Sắp xếp</h4>
          <select
            value={`${filters.sortBy || ''}_${filters.sortOrder || ''}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('_');
              onFilterChange({ ...filters, sortBy: sortBy || undefined, sortOrder: sortOrder || undefined, page: 1 });
            }}
            className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="_">Mặc định</option>
            <option value="price_asc">Giá: Thấp → Cao</option>
            <option value="price_desc">Giá: Cao → Thấp</option>
            <option value="createdAt_desc">Mới nhất</option>
            <option value="name_asc">Tên A-Z</option>
          </select>
        </div>
      </div>
    </aside>
  );
}
