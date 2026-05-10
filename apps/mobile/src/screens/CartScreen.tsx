import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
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
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'PAYOS'>('PAYOS');
  const [vouchers, setVouchers] = useState<any[]>([]);
  const [showVouchers, setShowVouchers] = useState(false);
  const [appliedVoucher, setAppliedVoucher] = useState<any>(null);
  const [shippingName, setShippingName] = useState('');
  const [shippingPhone, setShippingPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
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
        fetchVouchers();
      } else {
        setLoading(false);
      }
    }, [isAuthenticated])
  );

  const fetchVouchers = async () => {
    try {
      const res = await apiClient.get('/vouchers/active');
      setVouchers(res.data);
    } catch (err) {
      console.log('Error fetching vouchers', err);
    }
  };

  const handleApplyVoucher = (voucher: any) => {
    if (cart.total_price < voucher.min_order_amount) {
      Alert.alert('Chưa đủ điều kiện', `Đơn hàng tối thiểu ${formatPrice(voucher.min_order_amount)} để áp dụng mã này.`);
      return;
    }
    setAppliedVoucher(voucher);
    setShowVouchers(false);
    Alert.alert('Thành công', 'Đã áp dụng mã giảm giá!');
  };

  const getDiscountAmount = () => {
    if (!appliedVoucher || !cart) return 0;
    if (appliedVoucher.type === 'PERCENT') {
      let discount = (cart.total_price * appliedVoucher.value) / 100;
      if (appliedVoucher.max_discount && discount > appliedVoucher.max_discount) {
        discount = appliedVoucher.max_discount;
      }
      return discount;
    }
    return appliedVoucher.value;
  };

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
    if (!shippingName.trim() || !shippingPhone.trim() || !shippingAddress.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ giao hàng.');
      return;
    }
    setCheckingOut(true);
    try {
      const response = await apiClient.post('/orders', {
        shipping_address: shippingAddress,
        shipping_name: shippingName,
        shipping_phone: shippingPhone,
        payment_method: paymentMethod,
        voucher_code: appliedVoucher ? appliedVoucher.code : undefined,
      });
      if (paymentMethod === 'PAYOS') {
        navigation.navigate('Payment', { order: response.data });
      } else {
        Alert.alert('Thành công', 'Đặt hàng thành công!');
        navigation.navigate('MainTabs', { screen: 'Profile' });
      }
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
        contentContainerStyle={{ paddingVertical: 12, paddingHorizontal: 16 }}
      />

      <View className="bg-white p-5 border-t border-gray-100 shadow-lg elevation-xl">
        {/* Voucher Section */}
        <TouchableOpacity
          onPress={() => setShowVouchers(true)}
          className="flex-row items-center justify-between bg-blue-50 p-3 rounded-xl mb-4 border border-blue-100"
        >
          <View className="flex-row items-center">
            <Ionicons name="ticket-outline" size={24} color="#2563eb" />
            <Text className="ml-3 font-semibold text-blue-700">
              {appliedVoucher ? `Đã áp dụng: ${appliedVoucher.code}` : 'Chọn mã giảm giá / Voucher'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#2563eb" />
        </TouchableOpacity>

        {appliedVoucher && (
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-gray-500 font-medium">Tạm tính:</Text>
            <Text className="font-medium text-gray-900">{formatPrice(cart.total_price)}</Text>
          </View>
        )}
        
        {appliedVoucher && (
          <View className="flex-row justify-between items-center mb-2">
            <View className="flex-row items-center">
              <Text className="text-gray-500 font-medium">Giảm giá</Text>
              <TouchableOpacity onPress={() => setAppliedVoucher(null)} className="ml-2">
                <Ionicons name="close-circle" size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
            <Text className="font-medium text-green-600">-{formatPrice(getDiscountAmount())}</Text>
          </View>
        )}

        <View className="mb-4">
          <Text className="text-gray-900 font-bold mb-3">Thông tin giao hàng</Text>
          <View className="space-y-3">
            <TextInput
              placeholder="Họ và tên người nhận"
              value={shippingName}
              onChangeText={setShippingName}
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800"
            />
            <TextInput
              placeholder="Số điện thoại"
              value={shippingPhone}
              onChangeText={setShippingPhone}
              keyboardType="phone-pad"
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800"
            />
            <TextInput
              placeholder="Địa chỉ giao hàng (Số nhà, đường, phường/xã, quận/huyện...)"
              value={shippingAddress}
              onChangeText={setShippingAddress}
              multiline
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 h-20"
              textAlignVertical="top"
            />
          </View>
        </View>

        <View className="mb-4">
          <Text className="text-gray-900 font-bold mb-3">Phương thức thanh toán</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => setPaymentMethod('PAYOS')}
              className={`flex-1 py-3 px-4 rounded-xl border ${
                paymentMethod === 'PAYOS' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
              }`}
            >
              <Text className={`text-center font-bold ${paymentMethod === 'PAYOS' ? 'text-blue-600' : 'text-gray-600'}`}>
                PayOS
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setPaymentMethod('COD')}
              className={`flex-1 py-3 px-4 rounded-xl border ${
                paymentMethod === 'COD' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
              }`}
            >
              <Text className={`text-center font-bold ${paymentMethod === 'COD' ? 'text-blue-600' : 'text-gray-600'}`}>
                Thanh toán COD
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View className="flex-row justify-between items-center mb-4 mt-2 border-t border-gray-100 pt-3">
          <Text className="text-gray-500 font-bold">Tổng thanh toán:</Text>
          <Text className="text-2xl font-bold text-blue-600">
            {formatPrice(Math.max(0, cart.total_price - getDiscountAmount()))}
          </Text>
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

      {/* Voucher Modal */}
      <Modal visible={showVouchers} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl min-h-[50%] max-h-[80%] p-5 pb-8">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-bold text-gray-900">Mã giảm giá</Text>
              <TouchableOpacity onPress={() => setShowVouchers(false)} className="p-2 bg-gray-100 rounded-full">
                <Ionicons name="close" size={24} color="#374151" />
              </TouchableOpacity>
            </View>
            
            {vouchers.length === 0 ? (
              <View className="items-center py-10">
                <Ionicons name="ticket-outline" size={48} color="#cbd5e1" />
                <Text className="text-gray-500 mt-4">Không có mã giảm giá nào</Text>
              </View>
            ) : (
              <FlatList
                data={vouchers}
                keyExtractor={v => v._id}
                renderItem={({ item }) => {
                  const eligible = cart.total_price >= item.min_order_amount;
                  return (
                    <TouchableOpacity
                      onPress={() => eligible ? handleApplyVoucher(item) : Alert.alert('Thông báo', `Đơn hàng tối thiểu ${formatPrice(item.min_order_amount)}`)}
                      className={`mb-3 border rounded-2xl p-4 flex-row items-center ${
                        eligible ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-gray-50 opacity-60'
                      }`}
                    >
                      <View className="bg-blue-100 p-3 rounded-xl mr-4">
                        <Ionicons name="gift-outline" size={24} color="#2563eb" />
                      </View>
                      <View className="flex-1">
                        <Text className="font-bold text-gray-900 text-base">{item.code}</Text>
                        <Text className="text-sm text-gray-600 mt-1">{item.description}</Text>
                        <Text className="text-xs text-gray-500 mt-1">Đơn tối thiểu: {formatPrice(item.min_order_amount)}</Text>
                      </View>
                      {appliedVoucher?._id === item._id && (
                        <Ionicons name="checkmark-circle" size={24} color="#16a34a" />
                      )}
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
