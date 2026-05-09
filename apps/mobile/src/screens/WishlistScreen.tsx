import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';

export default function WishlistScreen() {
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation<any>();

  const fetchWishlist = async () => {
    try {
      const res = await apiClient.get('/wishlist');
      setWishlist(res.data?.products || []);
    } catch (err) {
      console.error('Error fetching wishlist:', err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchWishlist();
    }, [])
  );

  const removeWishlist = async (productId: string) => {
    try {
      await apiClient.delete(`/wishlist/${productId}`);
      fetchWishlist();
    } catch (err) {
      console.error(err);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#e11d48" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-5 pt-4 pb-3 border-b border-gray-100 mb-2">
        <Text className="text-2xl font-bold text-gray-900">Yêu thích</Text>
      </View>

      {wishlist.length === 0 ? (
        <View className="flex-1 items-center justify-center p-6">
          <View className="w-24 h-24 bg-rose-50 rounded-full items-center justify-center mb-6">
            <Ionicons name="heart-outline" size={48} color="#e11d48" />
          </View>
          <Text className="text-xl font-bold text-gray-900 mb-2">Chưa có sản phẩm</Text>
          <Text className="text-gray-500 text-center mb-8">
            Hãy thêm những sản phẩm bạn yêu thích vào đây nhé
          </Text>
          <TouchableOpacity
            className="bg-rose-600 px-6 py-3 rounded-xl"
            onPress={() => navigation.navigate('Home')}
          >
            <Text className="text-white font-bold text-base">Khám phá ngay</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={wishlist}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => navigation.navigate('ProductDetail', { id: item._id })}
              className="flex-row bg-white p-4 mb-3 rounded-2xl shadow-sm border border-gray-100"
            >
              <Image
                source={{ uri: item.image_url || 'https://via.placeholder.com/100' }}
                className="w-24 h-24 rounded-xl bg-gray-50"
              />
              <View className="flex-1 ml-4 justify-between">
                <View>
                  <Text className="font-bold text-gray-900 text-base" numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text className="text-rose-600 font-bold text-lg mt-1">
                    {formatPrice(item.price)}
                  </Text>
                </View>
                <View className="flex-row justify-end">
                  <TouchableOpacity
                    onPress={() => removeWishlist(item._id)}
                    className="p-2 bg-rose-50 rounded-full"
                  >
                    <Ionicons name="heart" size={20} color="#e11d48" />
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}
