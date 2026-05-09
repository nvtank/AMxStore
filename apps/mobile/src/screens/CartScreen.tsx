import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function CartScreen({ navigation }: any) {
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const { isAuthenticated } = useAuth();

  const fetchCart = async () => {
    try {
      const res = await apiClient.get('/cart');
      setCart(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        fetchCart();
      } else {
        setLoading(false);
      }
    }, [isAuthenticated])
  );

  const updateQuantity = async (productId: string, quantity: number) => {
    if (quantity < 1) return;
    try {
      await apiClient.post('/cart/update', { productId, quantity });
      fetchCart();
    } catch (err: any) {
      Alert.alert('Lỗi', err.response?.data?.message || 'Không thể cập nhật số lượng');
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await apiClient.post('/cart/remove', { productId });
      fetchCart();
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể xóa sản phẩm');
    }
  };

  const handleCheckout = async () => {
    if (!cart?.items?.length) return;
    setCheckingOut(true);
    try {
      const response = await apiClient.post('/orders', {
        shipping_address: 'Địa chỉ mặc định',
        shipping_name: 'Khách hàng',
        shipping_phone: '0123456789',
        payment_method: 'BANK_TRANSFER',
      });
      navigation.navigate('Payment', { order: response.data });
    } catch (err: any) {
      Alert.alert('Lỗi', err.response?.data?.message || 'Không thể đặt hàng');
    } finally {
      setCheckingOut(false);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  if (!isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 p-6">
        <Ionicons name="cart-outline" size={80} color="#cbd5e1" className="mb-4" />
        <Text className="text-xl font-bold text-gray-900 mb-2">Chưa đăng nhập</Text>
        <Text className="text-gray-500 text-center mb-6">Vui lòng đăng nhập để xem giỏ hàng</Text>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
      </SafeAreaView>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 p-6">
        <View className="w-24 h-24 bg-blue-50 rounded-full items-center justify-center mb-6">
          <Ionicons name="cart-outline" size={48} color="#2563eb" />
        </View>
        <Text className="text-xl font-bold text-gray-900 mb-2">Giỏ hàng trống</Text>
        <Text className="text-gray-500 text-center mb-8">Bạn chưa có sản phẩm nào trong giỏ hàng</Text>
        <TouchableOpacity 
          className="bg-blue-600 px-6 py-3 rounded-xl"
          onPress={() => navigation.navigate('Home')}
        >
          <Text className="text-white font-bold text-base">Tiếp tục mua sắm</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const renderItem = ({ item }: { item: any }) => (
    <View className="flex-row bg-white p-4 mb-3 mx-4 rounded-2xl shadow-sm border border-gray-100">
      <Image
        source={{ uri: item.product?.image_url || 'https://via.placeholder.com/100' }}
        className="w-20 h-20 rounded-xl bg-gray-50"
      />
      <View className="flex-1 ml-4 justify-between">
        <View>
          <View className="flex-row justify-between items-start">
            <Text className="font-semibold text-gray-900 text-sm flex-1 pr-2" numberOfLines={2}>
              {item.product?.name || 'Sản phẩm không tồn tại'}
            </Text>
            <TouchableOpacity onPress={() => removeItem(item.product?._id)} className="p-1">
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
            </TouchableOpacity>
          </View>
          <Text className="font-bold text-blue-600 mt-1">{formatPrice(item.price)}</Text>
        </View>
        
        {item.product ? (
          <View className="flex-row items-center justify-between mt-3">
            <View className="flex-row items-center border border-gray-200 rounded-lg">
              <TouchableOpacity
                onPress={() => updateQuantity(item.product._id, item.quantity - 1)}
                className="px-3 py-1 bg-gray-50 active:bg-gray-100"
              >
                <Text className="text-base font-bold text-gray-700">-</Text>
              </TouchableOpacity>
              <Text className="px-3 py-1 font-medium border-x border-gray-200 min-w-[32px] text-center text-sm">
                {item.quantity}
              </Text>
              <TouchableOpacity
                onPress={() => updateQuantity(item.product._id, item.quantity + 1)}
                className="px-3 py-1 bg-gray-50 active:bg-gray-100"
              >
                <Text className="text-base font-bold text-gray-700">+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <Text className="text-red-500 text-xs mt-2">Vui lòng xóa sản phẩm này</Text>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-5 pt-4 pb-3 border-b border-gray-100 mb-2">
        <Text className="text-2xl font-bold text-gray-900">Giỏ hàng</Text>
      </View>

      <FlatList
        data={cart.items}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingVertical: 12 }}
      />

      <View className="bg-white p-5 border-t border-gray-100 shadow-lg elevation-xl">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-gray-500 font-medium">Tổng tiền ({cart.items.length} sản phẩm):</Text>
          <Text className="text-xl font-bold text-blue-600">{formatPrice(cart.total_price)}</Text>
        </View>
        <TouchableOpacity
          onPress={handleCheckout}
          disabled={checkingOut || cart.items.length === 0}
          className={`rounded-xl py-4 items-center flex-row justify-center ${
            checkingOut || cart.items.length === 0 ? 'bg-blue-400' : 'bg-blue-600'
          }`}
        >
          {checkingOut ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">Đặt hàng ngay</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
