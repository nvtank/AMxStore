import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import apiClient from '../services/api';

export default function CheckoutScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute();
  const { cart, paymentMethod: initialPaymentMethod, appliedVoucher } = route.params as any;

  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'PAYOS'>(initialPaymentMethod);
  const [form, setForm] = useState({
    shipping_name: '',
    shipping_phone: '',
    shipping_address: '',
    note: '',
  });

  const handleCheckout = async () => {
    if (!form.shipping_name || !form.shipping_phone || !form.shipping_address) {
      Alert.alert('Thông báo', 'Vui lòng điền đầy đủ thông tin giao hàng');
      return;
    }

    setLoading(true);
    try {
      const response = await apiClient.post('/orders', {
        ...form,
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
      setLoading(false);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900 ml-2">Thanh toán</Text>
      </View>

      <ScrollView className="flex-1 px-4 py-6">
        {/* Shipping Info Section */}
        <View className="bg-white rounded-2xl p-5 shadow-sm mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="location-outline" size={20} color="#2563eb" />
            <Text className="text-lg font-bold text-gray-900 ml-2">Thông tin giao hàng</Text>
          </View>

          <View className="space-y-4">
            <View>
              <Text className="text-sm font-semibold text-gray-600 mb-2">Họ tên người nhận</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                placeholder="Nguyễn Văn A"
                value={form.shipping_name}
                onChangeText={(text) => setForm({ ...form, shipping_name: text })}
              />
            </View>

            <View>
              <Text className="text-sm font-semibold text-gray-600 mb-2 mt-4">Số điện thoại</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                placeholder="0901234567"
                keyboardType="phone-pad"
                value={form.shipping_phone}
                onChangeText={(text) => setForm({ ...form, shipping_phone: text })}
              />
            </View>

            <View>
              <Text className="text-sm font-semibold text-gray-600 mb-2 mt-4">Địa chỉ chi tiết</Text>
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-900"
                placeholder="Số nhà, tên đường, Phường/Xã..."
                multiline
                numberOfLines={2}
                value={form.shipping_address}
                onChangeText={(text) => setForm({ ...form, shipping_address: text })}
              />
            </View>
          </View>
        </View>

        {/* Payment Method Section */}
        <View className="bg-white rounded-2xl p-5 shadow-sm mb-6">
          <View className="flex-row items-center mb-4">
            <Ionicons name="card-outline" size={20} color="#2563eb" />
            <Text className="text-lg font-bold text-gray-900 ml-2">Phương thức thanh toán</Text>
          </View>

          <View className="space-y-3">
            <TouchableOpacity
              onPress={() => setPaymentMethod('PAYOS')}
              className={`flex-row items-center p-4 rounded-xl border ${
                paymentMethod === 'PAYOS' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
              }`}
            >
              <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${paymentMethod === 'PAYOS' ? 'border-blue-600' : 'border-gray-300'}`}>
                {paymentMethod === 'PAYOS' && <View className="w-3 h-3 rounded-full bg-blue-600" />}
              </View>
              <View className="ml-3">
                <Text className={`font-bold ${paymentMethod === 'PAYOS' ? 'text-blue-600' : 'text-gray-900'}`}>PayOS</Text>
                <Text className="text-xs text-gray-500">Thanh toán qua mã QR ngân hàng</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPaymentMethod('COD')}
              className={`flex-row items-center p-4 rounded-xl border mt-3 ${
                paymentMethod === 'COD' ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
              }`}
            >
              <View className={`w-6 h-6 rounded-full border-2 items-center justify-center ${paymentMethod === 'COD' ? 'border-blue-600' : 'border-gray-300'}`}>
                {paymentMethod === 'COD' && <View className="w-3 h-3 rounded-full bg-blue-600" />}
              </View>
              <View className="ml-3">
                <Text className={`font-bold ${paymentMethod === 'COD' ? 'text-blue-600' : 'text-gray-900'}`}>Thanh toán COD</Text>
                <Text className="text-xs text-gray-500">Thanh toán khi nhận hàng</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Order Summary */}
        <View className="bg-white rounded-2xl p-5 shadow-sm mb-10">
          <Text className="text-lg font-bold text-gray-900 mb-4">Tóm tắt đơn hàng</Text>
          <View className="space-y-2">
            <View className="flex-row justify-between">
              <Text className="text-gray-500">Tạm tính</Text>
              <Text className="text-gray-900 font-medium">{formatPrice(cart.total_price)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-gray-500">Phí vận chuyển</Text>
              <Text className="text-green-600 font-medium">Miễn phí</Text>
            </View>
            {appliedVoucher && (
              <View className="flex-row justify-between">
                <Text className="text-gray-500">Giảm giá ({appliedVoucher.code})</Text>
                <Text className="text-red-500 font-medium">-{formatPrice(cart.total_price - (cart.total_price - (route.params as any).discountAmount))}</Text>
              </View>
            )}
            <View className="border-t border-gray-100 pt-3 mt-2 flex-row justify-between items-center">
              <Text className="text-base font-bold text-gray-900">Tổng cộng</Text>
              <Text className="text-xl font-bold text-blue-600">
                {formatPrice(Math.max(0, cart.total_price - (route.params as any).discountAmount))}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View className="p-4 bg-white border-t border-gray-100 shadow-xl">
        <TouchableOpacity
          onPress={handleCheckout}
          disabled={loading}
          className={`rounded-2xl py-4 items-center justify-center ${
            loading ? 'bg-blue-400' : 'bg-blue-600'
          }`}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">Xác nhận đặt hàng</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
