import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import apiClient from '../services/api';

const VIETQR_ACCOUNT = '1011200567890'; // STK MB Bank
const BANK_NAME = 'MB';
const MERCHANT_NAME = 'AMxStore';
const MERCHANT_CITY = 'HANOI';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);

export default function PaymentScreen() {
  const route = useRoute();
  const navigation = useNavigation<any>();

  const [confirming, setConfirming] = useState(false);

  const order = (route.params as any)?.order;

  const paymentNote = useMemo(() => {
    if (!order) return '';
    return order.payment_reference || `ORDER-${order._id?.slice(-8)}`;
  }, [order]);

  const qrImage = useMemo(() => {
    if (!order) return '';

    return `https://img.vietqr.io/image/${BANK_NAME}-${VIETQR_ACCOUNT}-compact2.png?amount=${order.total_amount}&addInfo=${encodeURIComponent(
      paymentNote
    )}&accountName=${encodeURIComponent(MERCHANT_NAME)}`;
  }, [order, paymentNote]);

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
          Thanh toán chuyển khoản
        </Text>

        <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
          <Text className="text-sm text-gray-500 mb-2">
            Số đơn hàng
          </Text>

          <Text className="font-semibold text-gray-900 mb-3">
            #{order._id?.slice(-8)}
          </Text>

          <Text className="text-sm text-gray-500">
            Tổng thanh toán
          </Text>

          <Text className="text-3xl font-bold text-blue-600 mb-5">
            {formatPrice(order.total_amount)}
          </Text>

          <Text className="text-sm text-gray-500 mb-1">
            Ngân hàng
          </Text>

          <Text className="font-semibold text-gray-900 mb-3">
            MB BANK
          </Text>

          <Text className="text-sm text-gray-500 mb-1">
            Số tài khoản
          </Text>

          <Text className="font-semibold text-gray-900 mb-4">
            {VIETQR_ACCOUNT}
          </Text>

          <Text className="text-sm text-gray-500 mb-1">
            Nội dung chuyển khoản
          </Text>

          <Text className="font-semibold text-red-500 text-base mb-4">
            {paymentNote}
          </Text>

          <Text className="text-sm text-gray-500 mb-2">
            Quét mã VietQR để thanh toán nhanh
          </Text>

          <View className="items-center justify-center bg-gray-50 p-4 rounded-3xl">
            <Image
              source={{ uri: qrImage }}
              className="w-72 h-72"
              resizeMode="contain"
            />
          </View>
        </View>

        <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6">
          <Text className="text-base font-semibold text-gray-900 mb-3">
            Hướng dẫn
          </Text>

          <Text className="text-gray-600 mb-2">
            1. Mở app ngân hàng hoặc ví điện tử.
          </Text>

          <Text className="text-gray-600 mb-2">
            2. Chọn tính năng quét mã QR.
          </Text>

          <Text className="text-gray-600 mb-2">
            3. Quét mã và kiểm tra:
          </Text>

          <Text className="text-gray-600 ml-2 mb-1">
            • Đúng số tài khoản
          </Text>

          <Text className="text-gray-600 ml-2 mb-1">
            • Đúng số tiền
          </Text>

          <Text className="text-gray-600 ml-2 mb-3">
            • Đúng nội dung chuyển khoản
          </Text>

          <Text className="text-gray-600 mb-2">
            4. Hoàn tất chuyển khoản.
          </Text>

          <Text className="text-gray-600">
            5. Nhấn nút "Xác nhận đã chuyển".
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