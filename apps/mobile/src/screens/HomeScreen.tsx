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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';
import { logout as apiLogout } from '../services/auth';
import { useAuth } from '../context/AuthContext';

export default function HomeScreen() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');

  const navigation = useNavigation<any>();
  const { logout: authLogout } = useAuth();

  const fetchProducts = useCallback(async (pageNum: number = 1, categoryId?: string | null) => {
    setError('');
    try {
      const params: any = { page: pageNum, limit: 20 };
      if (categoryId) params.category = categoryId;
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
  }, []);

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
  }, [fetchProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchProducts(1, selectedCategory);
  };

  const onEndReached = () => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchProducts(nextPage, selectedCategory);
  };

  const handleCategorySelect = (categoryId: string | null) => {
    setSelectedCategory(categoryId);
    setPage(1);
    setLoading(true);
    fetchProducts(1, categoryId);
  };

  const handleLogout = async () => {
    await apiLogout();
    authLogout();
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
      {/* Header */}
      <View className="bg-white px-5 pt-4 pb-3 border-b border-gray-100">
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-row items-center">
            <View className="w-8 h-8 bg-blue-600 rounded-lg items-center justify-center mr-2">
              <Text className="text-white font-black text-sm">A</Text>
            </View>
            <Text className="text-2xl font-bold text-gray-900">AMxStore</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} className="p-2">
            <Ionicons name="log-out-outline" size={24} color="#ef4444" />
          </TouchableOpacity>
        </View>

        {/* Search Bar - Navigate to SearchScreen */}
        <TouchableOpacity 
          className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3 mb-4"
          onPress={() => navigation.navigate('Search')}
          activeOpacity={0.8}
        >
          <Ionicons name="search-outline" size={20} color="#9ca3af" />
          <Text className="text-gray-500 ml-2 font-medium">Tìm kiếm sản phẩm...</Text>
        </TouchableOpacity>

        {/* Category Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-1">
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

      {/* Product Grid */}
      {loading && page === 1 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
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
              {error ? (
                <Text className="text-red-500 text-center text-base px-6">{error}</Text>
              ) : (
                <Text className="text-gray-400 text-base">Không có sản phẩm nào</Text>
              )}
            </View>
          }
        />
      )}

      {/* Floating Action Button for Chat Assistant */}
      <TouchableOpacity
        onPress={() => navigation.navigate('ChatAssistant')}
        className="absolute bottom-6 right-6 bg-blue-600 w-14 h-14 rounded-full items-center justify-center shadow-lg elevation-xl z-50 border-2 border-white"
      >
        <Text className="text-2xl">🤖</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
