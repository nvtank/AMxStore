import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import apiClient from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function PaymentScreen() {
  const route = useRoute();
  const navigation = useNavigation<any>();

  const [confirming, setConfirming] = useState(false);

  const order = (route.params as any)?.order;

  const handleOpenPayOS = async () => {
    const url = order?.checkoutUrl || order?.checkout_url;
    if (!url) {
      Alert.alert('Lỗi', 'Không tìm thấy đường dẫn thanh toán PayOS');
      return;
    }
    
    try {
      await Linking.openURL(url);
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể mở trang thanh toán');
    }
  };

  const handleConfirmTransfer = async () => {
    if (!order) return;

    setConfirming(true);

    try {
      await apiClient.post(`/orders/${order._id}/confirm-payment`);

      Alert.alert(
        'Xác nhận thành công',
        'Thanh toán đã được ghi nhận. Đơn hàng sẽ được xử lý.'
      );

      navigation.navigate('MainTabs', { screen: 'Profile' });
    } catch (err: any) {
      Alert.alert(
        'Lỗi',
        err.response?.data?.message ||
          'Không thể xác nhận quá trình chuyển khoản'
      );
    } finally {
      setConfirming(false);
    }
  };

  if (!order) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 p-6">
        <Text className="text-lg font-semibold text-gray-900">
          Không tìm thấy đơn hàng.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text className="text-2xl font-bold text-gray-900 mb-3">
          Thanh toán qua PayOS
        </Text>

        <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-5 items-center">
          <View className="w-20 h-20 bg-blue-50 rounded-full items-center justify-center mb-4">
            <Ionicons name="card-outline" size={40} color="#2563eb" />
          </View>
          
          <Text className="text-sm text-gray-500 mb-1">
            Mã đơn hàng
          </Text>
          <Text className="font-semibold text-gray-900 mb-4 text-lg">
            #{order._id?.slice(-8).toUpperCase()}
          </Text>

          <Text className="text-sm text-gray-500 mb-1">
            Tổng thanh toán
          </Text>
          <Text className="text-3xl font-bold text-blue-600 mb-6">
            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total_amount)}
          </Text>

          <TouchableOpacity
            onPress={handleOpenPayOS}
            className="w-full bg-indigo-600 hover:bg-indigo-700 rounded-2xl py-4 flex-row items-center justify-center mb-4"
          >
            <Ionicons name="open-outline" size={20} color="white" style={{ marginRight: 8 }} />
            <Text className="text-white font-bold text-base">
              Mở trang thanh toán PayOS
            </Text>
          </TouchableOpacity>
        </View>

        <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6">
          <Text className="text-base font-semibold text-gray-900 mb-3">
            Hướng dẫn thanh toán
          </Text>

          <Text className="text-gray-600 mb-2">
            1. Nhấn nút "Mở trang thanh toán PayOS" ở trên.
          </Text>

          <Text className="text-gray-600 mb-2">
            2. Trình duyệt sẽ mở cổng thanh toán an toàn.
          </Text>

          <Text className="text-gray-600 mb-2">
            3. Bạn dùng ứng dụng ngân hàng quét mã QR trên màn hình thanh toán.
          </Text>

          <Text className="text-gray-600 mb-2">
            4. Sau khi chuyển tiền xong, hệ thống sẽ tự động xác nhận đơn hàng của bạn.
          </Text>
          
          <Text className="text-gray-600">
            5. Nếu thanh toán xong nhưng trạng thái chưa cập nhật, hãy nhấn "Xác nhận đã chuyển" ở dưới.
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleConfirmTransfer}
          disabled={confirming}
          className={`rounded-3xl py-4 items-center ${
            confirming ? 'bg-blue-400' : 'bg-blue-600'
          }`}
        >
          {confirming ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white font-bold text-lg">
              Xác nhận đã chuyển
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}