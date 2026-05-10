import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';

const BRANDS = ['Yonex', 'Victor', 'Lining', 'Mizuno', 'Kumpoo', 'Felet'];

export default function ProductsScreen() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');

  // Advanced Filters
  const [showFilters, setShowFilters] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const navigation = useNavigation<any>();

  const fetchProducts = useCallback(async (
    pageNum: number = 1, 
    categoryId?: string | null,
    filters?: any
  ) => {
    setError('');
    try {
      const params: any = { 
        page: pageNum, 
        limit: 20,
        sortBy: filters?.sortBy || sortBy,
        sortOrder: filters?.sortOrder || sortOrder
      };
      
      if (categoryId) params.category = categoryId;
      if (filters?.minPrice) params.minPrice = filters.minPrice;
      if (filters?.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters?.brand) params.brand = filters.brand;

      const res = await apiClient.get('/products', { params });
      const data = res.data.data || res.data;

      if (pageNum === 1) {
        setProducts(data);
      } else {
        setProducts(prev => [...prev, ...data]);
      }
      setHasMore(data.length >= 20);
    } catch (err) {
      console.error(err);
      setError('Không thể tải sản phẩm. Vui lòng kiểm tra kết nối đến backend.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [sortBy, sortOrder]);

  const fetchCategories = async () => {
    try {
      const res = await apiClient.get('/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts(1);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchProducts(1, selectedCategory, {
      minPrice,
      maxPrice,
      brand: selectedBrand,
      sortBy,
      sortOrder
    });
  };

  const onEndReached = () => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(nextPage, selectedCategory, {
      minPrice,
      maxPrice,
      brand: selectedBrand,
      sortBy,
      sortOrder
    });
  };

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
    setPage(1);
    setLoading(true);
    fetchProducts(1, categoryId, {
      minPrice,
      maxPrice,
      brand: selectedBrand,
      sortBy,
      sortOrder
    });
  };

  const applyFilters = () => {
    setShowFilters(false);
    setPage(1);
    setLoading(true);
    fetchProducts(1, selectedCategory, {
      minPrice,
      maxPrice,
      brand: selectedBrand,
      sortBy,
      sortOrder
    });
  };

  const resetFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSelectedBrand(null);
    setSortBy('createdAt');
    setSortOrder('desc');
    setShowFilters(false);
    setPage(1);
    setLoading(true);
    fetchProducts(1, selectedCategory, {
      minPrice: '',
      maxPrice: '',
      brand: null,
      sortBy: 'createdAt',
      sortOrder: 'desc'
    });
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const renderProduct = ({ item }: { item: any }) => (
    <TouchableOpacity
      className="flex-1 bg-white rounded-2xl m-1.5 shadow-sm border border-gray-100 overflow-hidden"
      activeOpacity={0.7}
      onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
    >
      <View className="relative">
        <Image
          source={{ uri: item.image_url || 'https://via.placeholder.com/200' }}
          className="w-full aspect-square"
          resizeMode="cover"
        />
        {item.is_hot && (
          <View className="absolute top-2 left-2 bg-red-500 rounded-full px-2 py-0.5">
            <Text className="text-white text-xs font-bold">🔥 Hot</Text>
          </View>
        )}
        {item.is_new && (
          <View className="absolute top-2 right-2 bg-green-500 rounded-full px-2 py-0.5">
            <Text className="text-white text-xs font-bold">Mới</Text>
          </View>
        )}
      </View>
      <View className="p-3">
        <Text className="text-xs text-gray-400 uppercase">{item.brand}</Text>
        <Text className="text-sm font-semibold text-gray-900 mt-0.5" numberOfLines={2}>{item.name}</Text>
        {item.averageRating > 0 && (
          <Text className="text-xs text-gray-500 mt-1">⭐ {item.averageRating}</Text>
        )}
        <View className="flex-row items-center gap-2 mt-2">
          {item.sale_price ? (
            <>
              <Text className="text-sm font-bold text-red-600">{formatPrice(item.sale_price)}</Text>
              <Text className="text-xs text-gray-400 line-through">{formatPrice(item.price)}</Text>
            </>
          ) : (
            <Text className="text-sm font-bold text-blue-600">{formatPrice(item.price)}</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-5 pt-4 pb-3 border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900 mb-4">Sản phẩm</Text>

        <View className="flex-row items-center gap-2 mb-2">
          <TouchableOpacity 
            className="flex-1 flex-row items-center bg-gray-100 rounded-xl px-4 py-3"
            onPress={() => navigation.navigate('Search')}
            activeOpacity={0.8}
          >
            <Ionicons name="search-outline" size={20} color="#9ca3af" />
            <Text className="text-gray-500 ml-2 font-medium">Tìm sản phẩm...</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={() => setShowFilters(true)}
            className={`p-3 rounded-xl ${selectedBrand || minPrice || maxPrice ? 'bg-blue-600' : 'bg-gray-100'}`}
          >
            <Ionicons 
              name="options-outline" 
              size={22} 
              color={selectedBrand || minPrice || maxPrice ? '#ffffff' : '#4b5563'} 
            />
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2">
          <TouchableOpacity
            onPress={() => handleCategorySelect(null)}
            className={`mr-2 px-4 py-2 rounded-full ${
              !selectedCategory ? 'bg-blue-600' : 'bg-gray-100'
            }`}
          >
            <Text className={`text-sm font-medium ${!selectedCategory ? 'text-white' : 'text-gray-600'}`}>
              Tất cả
            </Text>
          </TouchableOpacity>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat._id}
              onPress={() => handleCategorySelect(cat._id)}
              className={`mr-2 px-4 py-2 rounded-full ${
                selectedCategory === cat._id ? 'bg-blue-600' : 'bg-gray-100'
              }`}
            >
              <Text className={`text-sm font-medium ${
                selectedCategory === cat._id ? 'text-white' : 'text-gray-600'
              }`}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={products}
        numColumns={2}
        renderItem={renderProduct}
        keyExtractor={item => item._id}
        contentContainerStyle={{ padding: 8, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563eb']} />
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          hasMore && !refreshing ? (
            <ActivityIndicator size="small" color="#2563eb" style={{ padding: 16 }} />
          ) : null
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            {loading ? <ActivityIndicator size="large" color="#2563eb" /> : (
              <Text className="text-gray-400 text-base">Không có sản phẩm nào</Text>
            )}
          </View>
        }
      />

      {/* Filter Modal */}
      <Modal visible={showFilters} animationType="slide" transparent={true}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-[40px] p-6 pb-10">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-900">Bộ lọc</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <Ionicons name="close-outline" size={28} color="#000" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="font-bold text-gray-900 mb-3">Sắp xếp</Text>
              <View className="flex-row flex-wrap gap-2 mb-6">
                {[
                  { id: 'new', label: 'Mới nhất', field: 'createdAt', order: 'desc' },
                  { id: 'price_asc', label: 'Giá thấp → cao', field: 'price', order: 'asc' },
                  { id: 'price_desc', label: 'Giá cao → thấp', field: 'price', order: 'desc' },
                ].map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    onPress={() => { setSortBy(s.field); setSortOrder(s.order as any); }}
                    className={`px-4 py-2 rounded-full border ${
                      sortBy === s.field && sortOrder === s.order ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-200'
                    }`}
                  >
                    <Text className={`${sortBy === s.field && sortOrder === s.order ? 'text-white' : 'text-gray-600'} text-xs font-medium`}>
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text className="font-bold text-gray-900 mb-3">Khoảng giá</Text>
              <View className="flex-row items-center gap-3 mb-6">
                <TextInput
                  placeholder="Tối thiểu"
                  keyboardType="numeric"
                  value={minPrice}
                  onChangeText={setMinPrice}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm"
                />
                <TextInput
                  placeholder="Tối đa"
                  keyboardType="numeric"
                  value={maxPrice}
                  onChangeText={setMaxPrice}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm"
                />
              </View>

              <Text className="font-bold text-gray-900 mb-3">Thương hiệu</Text>
              <View className="flex-row flex-wrap gap-2 mb-8">
                {BRANDS.map((brand) => (
                  <TouchableOpacity
                    key={brand}
                    onPress={() => setSelectedBrand(selectedBrand === brand ? null : brand)}
                    className={`px-4 py-2 rounded-full border ${
                      selectedBrand === brand ? 'bg-blue-600 border-blue-600' : 'bg-white border-gray-200'
                    }`}
                  >
                    <Text className={`${selectedBrand === brand ? 'text-white' : 'text-gray-600'} text-xs font-medium`}>
                      {brand}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View className="flex-row gap-3">
              <TouchableOpacity onPress={resetFilters} className="flex-1 bg-gray-100 py-4 rounded-2xl items-center">
                <Text className="text-gray-600 font-bold">Đặt lại</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={applyFilters} className="flex-[2] bg-blue-600 py-4 rounded-2xl items-center shadow-lg shadow-blue-200">
                <Text className="text-white font-bold">Áp dụng</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
