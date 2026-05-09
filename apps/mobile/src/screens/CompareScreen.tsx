import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';

export default function CompareScreen({ route, navigation }: any) {
  const { baseProductId } = route.params;
  const [baseProduct, setBaseProduct] = useState<any>(null);
  const [compareProduct, setCompareProduct] = useState<any>(null);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => {
    fetchData();
  }, [baseProductId]);

  const fetchData = async () => {
    try {
      const resBase = await apiClient.get(`/products/${baseProductId}`);
      setBaseProduct(resBase.data);

      const resAll = await apiClient.get('/products');
      const productsArray = resAll.data?.data || resAll.data?.products || [];
      const filtered = Array.isArray(productsArray) 
        ? productsArray.filter((p: any) => p._id !== baseProductId)
        : [];
      setAllProducts(filtered);
    } catch (err) {
      console.log('Error fetching compare data', err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (loading || !baseProduct) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </SafeAreaView>
    );
  }

  const renderProductColumn = (product: any, isBase: boolean) => {
    if (!product) {
      return (
        <TouchableOpacity
          onPress={() => setShowPicker(true)}
          className="flex-1 items-center justify-center border-2 border-dashed border-blue-200 rounded-3xl p-4 bg-blue-50/50 min-h-[300px]"
        >
          <View className="w-16 h-16 bg-blue-100 rounded-full items-center justify-center mb-4">
            <Ionicons name="add" size={32} color="#2563eb" />
          </View>
          <Text className="text-blue-600 font-semibold text-center">Chọn vợt để so sánh</Text>
        </TouchableOpacity>
      );
    }

    return (
      <View className="flex-1 border border-gray-100 rounded-3xl p-3 bg-white shadow-sm">
        {!isBase && (
          <TouchableOpacity 
            onPress={() => setCompareProduct(null)}
            className="absolute top-2 right-2 z-10 bg-gray-100 rounded-full p-1"
          >
            <Ionicons name="close" size={16} color="#6b7280" />
          </TouchableOpacity>
        )}
        <Image
          source={{ uri: product.image_url || 'https://via.placeholder.com/200' }}
          className="w-full h-32 rounded-2xl bg-gray-50 mb-3"
          resizeMode="contain"
        />
        <Text className="text-xs text-blue-600 font-bold mb-1 line-clamp-1" numberOfLines={1}>{product.brand}</Text>
        <Text className="font-bold text-gray-900 text-sm mb-2 h-10" numberOfLines={2}>{product.name}</Text>
        <Text className="text-red-600 font-bold mb-4">{formatPrice(product.sale_price || product.price)}</Text>

        <View className="space-y-3 border-t border-gray-100 pt-3">
          <View>
            <Text className="text-xs text-gray-400">Trọng lượng</Text>
            <Text className="text-sm font-semibold text-gray-800">{product.weight || '--'}</Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400">Độ cứng đũa (Flex)</Text>
            <Text className="text-sm font-semibold text-gray-800">{product.shaft_flexibility || '--'}</Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400">Điểm cân bằng</Text>
            <Text className="text-sm font-semibold text-gray-800">{product.balance_point || '--'}</Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400">Cán cầm</Text>
            <Text className="text-sm font-semibold text-gray-800">{product.grip_size || '--'}</Text>
          </View>
          <View>
            <Text className="text-xs text-gray-400">Lực căng tối đa</Text>
            <Text className="text-sm font-semibold text-gray-800">{product.max_tension ? `${product.max_tension} lbs` : '--'}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('ProductDetail', { productId: product._id })}
          className="mt-5 bg-gray-900 rounded-xl py-2 items-center"
        >
          <Text className="text-white font-bold text-xs">Xem chi tiết</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 mr-2">
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900">So sánh vợt</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <View className="flex-row gap-3">
          {renderProductColumn(baseProduct, true)}
          {renderProductColumn(compareProduct, false)}
        </View>
      </ScrollView>

      {/* Select Product Modal */}
      <Modal visible={showPicker} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl h-[80%] p-5 pb-8">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold text-gray-900">Chọn vợt để so sánh</Text>
              <TouchableOpacity onPress={() => setShowPicker(false)} className="p-2 bg-gray-100 rounded-full">
                <Ionicons name="close" size={24} color="#374151" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={allProducts}
              keyExtractor={p => p._id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setCompareProduct(item);
                    setShowPicker(false);
                  }}
                  className="flex-row bg-gray-50 p-3 mb-3 rounded-2xl border border-gray-100 items-center"
                >
                  <Image source={{ uri: item.image_url }} className="w-16 h-16 rounded-xl bg-white mr-4" resizeMode="contain" />
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 text-sm" numberOfLines={2}>{item.name}</Text>
                    <Text className="text-blue-600 font-bold mt-1">{formatPrice(item.sale_price || item.price)}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
