import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  Linking,
  Image,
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
      // Gọi API verify của PayOS
      const res = await apiClient.post('/payment/verify', { orderCode: order.order_code });
      
      if (res.data.status === 'PAID') {
        Alert.alert(
          'Thanh toán thành công',
          'Đơn hàng của bạn đã được thanh toán và đang được xử lý.'
        );
        navigation.navigate('MainTabs', { screen: 'Profile' });
      } else {
        Alert.alert(
          'Thông báo',
          'Hệ thống chưa nhận được thanh toán của bạn. Vui lòng thử lại sau vài phút hoặc nhấn "Xác nhận đã chuyển" nếu bạn đã thanh toán thành công.'
        );
      }
    } catch (err: any) {
      Alert.alert(
        'Lỗi',
        'Không thể kiểm tra trạng thái thanh toán. Vui lòng thử lại sau.'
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
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity onPress={() => navigation.navigate('MainTabs', { screen: 'Cart' })} className="p-2">
          <Ionicons name="close" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text className="text-xl font-bold text-gray-900 ml-2">Thanh toán PayOS</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-5 items-center">
          <Text className="text-sm text-gray-500 mb-1">
            Tổng thanh toán
          </Text>
          <Text className="text-3xl font-bold text-blue-600 mb-6">
            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(order.total_amount)}
          </Text>

          {order.qr_code ? (
            <View className="items-center bg-white p-4 rounded-3xl shadow-sm border border-gray-50 mb-6">
               <Text className="text-xs font-bold text-gray-400 mb-4 uppercase tracking-widest">Quét mã QR để thanh toán</Text>
               <Image 
                source={{ uri: order.qr_code }} 
                style={{ width: 256, height: 256 }}
                resizeMode="contain"
               />
               <View className="mt-4 flex-row items-center bg-blue-50 px-3 py-1 rounded-full">
                  <Ionicons name="shield-checkmark" size={14} color="#2563eb" />
                  <Text className="ml-1 text-[10px] font-bold text-blue-600">THANH TOÁN AN TOÀN QUA PAYOS</Text>
               </View>
            </View>
          ) : (
            <View className="w-full bg-orange-50 p-4 rounded-2xl mb-6 flex-row items-center">
              <Ionicons name="warning-outline" size={20} color="#f97316" />
              <Text className="text-orange-600 text-xs ml-2 flex-1">
                Không tìm thấy mã QR. Vui lòng nhấn "Mở trong trình duyệt" hoặc liên hệ hỗ trợ.
              </Text>
            </View>
          )}
          
          <View className="w-full flex-row justify-between mb-6 px-4">
            <View>
              <Text className="text-[10px] text-gray-400 uppercase font-bold">Mã đơn hàng</Text>
              <Text className="font-bold text-gray-900">#{order._id?.slice(-8).toUpperCase()}</Text>
            </View>
            <View className="items-end">
              <Text className="text-[10px] text-gray-400 uppercase font-bold">Trạng thái</Text>
              <Text className="font-bold text-orange-500">Chờ thanh toán</Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={handleOpenPayOS}
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3 flex-row items-center justify-center"
          >
            <Ionicons name="open-outline" size={18} color="#4b5563" style={{ marginRight: 8 }} />
            <Text className="text-gray-600 font-bold text-sm">
              Mở trong trình duyệt
            </Text>
          </TouchableOpacity>
        </View>

        <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6">
          <Text className="text-base font-semibold text-gray-900 mb-3 flex-row items-center">
            <Ionicons name="information-circle-outline" size={20} color="#2563eb" /> Hướng dẫn
          </Text>

          <View className="space-y-3">
            <View className="flex-row">
              <Text className="text-blue-600 font-bold mr-2">1.</Text>
              <Text className="text-gray-600 flex-1">Dùng ứng dụng ngân hàng hoặc ví điện tử quét mã QR phía trên.</Text>
            </View>
            <View className="flex-row">
              <Text className="text-blue-600 font-bold mr-2">2.</Text>
              <Text className="text-gray-600 flex-1">Kiểm tra thông tin số tiền và nội dung chuyển khoản.</Text>
            </View>
            <View className="flex-row">
              <Text className="text-blue-600 font-bold mr-2">3.</Text>
              <Text className="text-gray-600 flex-1">Xác nhận chuyển tiền trên ứng dụng ngân hàng.</Text>
            </View>
            <View className="flex-row">
              <Text className="text-blue-600 font-bold mr-2">4.</Text>
              <Text className="text-gray-600 flex-1">Sau khi hoàn tất, nhấn nút bên dưới để kiểm tra trạng thái.</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleConfirmTransfer}
          disabled={confirming}
          className={`rounded-3xl py-4 items-center shadow-lg ${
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
        
        <TouchableOpacity 
          onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
          className="mt-6 items-center"
        >
          <Text className="text-gray-400 font-medium">Để sau, quay lại trang chủ</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}