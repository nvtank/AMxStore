import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import apiClient from '../services/api';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const navigation = useNavigation<any>();

  // Simple debounce implementation
  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      setHasSearched(false);
      return;
    }

    const timer = setTimeout(() => {
      performSearch(query);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const performSearch = async (searchQuery: string) => {
    setLoading(true);
    setHasSearched(true);
    try {
      // In NestJS backend, we might not have a dedicated search endpoint, 
      // but the get products endpoint might support filtering.
      // If not, we will fetch all and filter client side for now.
      const res = await apiClient.get('/products', { params: { limit: 100 } });
      const data = res.data.data || res.data;
      
      const filtered = data.filter((p: any) => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      setResults(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const renderProduct = ({ item }: { item: any }) => (
    <TouchableOpacity
      className="flex-row bg-white p-3 mb-3 mx-4 rounded-xl shadow-sm border border-gray-100 items-center"
      onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
    >
      <Image
        source={{ uri: item.image_url || 'https://via.placeholder.com/100' }}
        className="w-16 h-16 rounded-lg bg-gray-50"
      />
      <View className="flex-1 ml-4 justify-center">
        <Text className="text-xs text-blue-600 font-semibold mb-1 uppercase tracking-wider">{item.brand}</Text>
        <Text className="font-semibold text-gray-900 text-sm mb-1" numberOfLines={2}>{item.name}</Text>
        {item.sale_price ? (
          <View className="flex-row items-center gap-2">
            <Text className="text-sm font-bold text-red-600">{formatPrice(item.sale_price)}</Text>
            <Text className="text-xs text-gray-400 line-through">{formatPrice(item.price)}</Text>
          </View>
        ) : (
          <Text className="text-sm font-bold text-blue-600">{formatPrice(item.price)}</Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-4 pt-4 pb-3 border-b border-gray-100">
        <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-2">
          <Ionicons name="search-outline" size={20} color="#6b7280" />
          <TextInput
            className="flex-1 ml-2 text-base text-gray-900 h-10"
            placeholder="Tìm kiếm vợt, thương hiệu..."
            placeholderTextColor="#9ca3af"
            value={query}
            onChangeText={setQuery}
            autoFocus
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : hasSearched && results.length === 0 ? (
        <View className="flex-1 items-center justify-center p-6">
          <Ionicons name="search-outline" size={64} color="#cbd5e1" className="mb-4" />
          <Text className="text-gray-500 text-center text-base">
            Không tìm thấy kết quả nào cho "{query}"
          </Text>
        </View>
      ) : !hasSearched ? (
        <View className="flex-1 items-center justify-center p-6">
          <Ionicons name="search-circle-outline" size={80} color="#e2e8f0" className="mb-4" />
          <Text className="text-gray-400 text-center text-sm">
            Nhập tên sản phẩm hoặc thương hiệu để tìm kiếm
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          renderItem={renderProduct}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ paddingVertical: 12 }}
        />
      )}
    </SafeAreaView>
  );
}
