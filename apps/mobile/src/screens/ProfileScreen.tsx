import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getStoredUser, logout as apiLogout } from '../services/auth';

export default function ProfileScreen({ navigation }: any) {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { logout: authLogout, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState('PENDING');

  const fetchProfileData = async () => {
    try {
      const storedUser = await getStoredUser();
      setUser(storedUser);

      const resOrders = await apiClient.get('/orders/my-orders');
      setOrders(resOrders.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated) {
        fetchProfileData();
      } else {
        setLoading(false);
      }
    }, [isAuthenticated])
  );

  const filteredOrders = orders.filter(order => {
    if (activeTab === 'PENDING') return order.status === 'PENDING';
    if (activeTab === 'PROCESSING') return order.status === 'PROCESSING' || order.status === 'SHIPPED';
    if (activeTab === 'DELIVERED') return order.status === 'DELIVERED';
    return true;
  });

  const handleLogout = async () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          await apiLogout();
          authLogout();
        },
      },
    ]);
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'text-yellow-600 bg-yellow-100';
      case 'PROCESSING': return 'text-blue-600 bg-blue-100';
      case 'SHIPPED': return 'text-indigo-600 bg-indigo-100';
      case 'DELIVERED': return 'text-green-600 bg-green-100';
      case 'CANCELLED': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Chờ xử lý';
      case 'PROCESSING': return 'Đang xử lý';
      case 'SHIPPED': return 'Đang giao';
      case 'DELIVERED': return 'Đã giao';
      case 'CANCELLED': return 'Đã hủy';
      default: return status;
    }
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-gray-50 p-6">
        <Ionicons name="person-circle-outline" size={80} color="#cbd5e1" className="mb-4" />
        <Text className="text-xl font-bold text-gray-900 mb-2">Chưa đăng nhập</Text>
        <Text className="text-gray-500 text-center mb-6">Vui lòng đăng nhập để xem thông tin cá nhân</Text>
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

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="bg-white px-5 pt-4 pb-3 border-b border-gray-100 mb-0">
        <Text className="text-2xl font-bold text-gray-900">Tài khoản</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 0, paddingBottom: 24 }}>
        {/* Profile Card */}
        <View className="px-4 pt-6">
          <View className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 items-center mb-6">
            <View className="w-20 h-20 bg-blue-600 rounded-full items-center justify-center mb-4 shadow-lg shadow-blue-200">
              <Text className="text-white text-3xl font-black">
                {(user?.name || user?.email)?.[0]?.toUpperCase()}
              </Text>
            </View>
            <Text className="text-xl font-bold text-gray-900 mb-1">{user?.name || 'Người dùng'}</Text>
            <Text className="text-sm text-gray-500 mb-4">{user?.email}</Text>
            <View className="flex-row gap-3">
              <TouchableOpacity 
                onPress={() => navigation.navigate('ChangePassword')}
                className="flex-row items-center bg-blue-50 px-5 py-2.5 rounded-full"
              >
                <Ionicons name="lock-closed-outline" size={18} color="#2563eb" />
                <Text className="text-blue-600 font-semibold ml-2">Đổi mật khẩu</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={handleLogout}
                className="flex-row items-center bg-red-50 px-5 py-2.5 rounded-full"
              >
                <Ionicons name="log-out-outline" size={18} color="#ef4444" />
                <Text className="text-red-500 font-semibold ml-2">Đăng xuất</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Status Tabs */}
        <View className="flex-row bg-white border-y border-gray-100 mb-6">
          {[
            { id: 'PENDING', label: 'Chờ xử lý', icon: 'time-outline' },
            { id: 'PROCESSING', label: 'Đang xử lý', icon: 'sync-outline' },
            { id: 'DELIVERED', label: 'Đã giao', icon: 'checkmark-circle-outline' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 items-center border-b-2 ${
                activeTab === tab.id ? 'border-blue-600' : 'border-transparent'
              }`}
            >
              <Ionicons 
                name={tab.icon as any} 
                size={20} 
                color={activeTab === tab.id ? '#2563eb' : '#9ca3af'} 
              />
              <Text className={`text-[10px] mt-1 font-bold ${
                activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'
              }`}>
                {tab.label.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View className="px-4">
          <Text className="text-lg font-bold text-gray-900 mb-4 ml-1">
            Danh sách đơn hàng
          </Text>

          {filteredOrders.length === 0 ? (
            <View className="bg-white rounded-3xl p-12 items-center border border-gray-100 shadow-sm">
              <View className="w-20 h-20 bg-gray-50 rounded-full items-center justify-center mb-4">
                <Ionicons name="receipt-outline" size={40} color="#cbd5e1" />
              </View>
              <Text className="text-gray-400 font-medium text-center">Không có đơn hàng nào trong mục này</Text>
            </View>
          ) : (
            filteredOrders.map((order) => (
              <View key={order._id} className="bg-white rounded-2xl p-5 mb-4 shadow-sm border border-gray-100">
                <View className="flex-row justify-between items-start mb-4">
                  <View>
                    <Text className="text-xs text-gray-400 font-mono mb-1">#{order._id?.slice(-8)}</Text>
                    <Text className="font-semibold text-gray-900">
                      {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                    </Text>
                  </View>
                  <View className={`px-3 py-1 rounded-full ${getStatusColor(order.status).split(' ')[1]}`}>
                    <Text className={`text-xs font-bold ${getStatusColor(order.status).split(' ')[0]}`}>
                      {getStatusText(order.status)}
                    </Text>
                  </View>
                </View>

                <View className="mb-4">
                  {order.items?.map((item: any) => (
                    <View key={item._id} className="flex-row justify-between text-sm py-1 border-b border-gray-50 last:border-0">
                      <Text className="text-gray-600 flex-1 pr-4" numberOfLines={1}>
                        {item.quantity}x {item.product?.name || 'Sản phẩm đã bị xóa'}
                      </Text>
                      <Text className="font-medium text-gray-900">{formatPrice(item.price * item.quantity)}</Text>
                    </View>
                  ))}
                </View>

                <View className="pt-3 border-t border-gray-100 flex-row justify-between items-center mb-3">
                  <Text className="text-gray-500 font-medium">Tổng thanh toán</Text>
                  <Text className="text-lg font-bold text-blue-600">{formatPrice(order.total_amount)}</Text>
                </View>

                <View className="bg-gray-50 rounded-xl p-3 border border-gray-100 mb-2">
                  <View className="flex-row justify-between items-center mb-1">
                    <Text className="text-xs text-gray-500">Phương thức</Text>
                    <Text className="text-xs font-semibold text-gray-900">
                      {order.payment_method === 'PAYOS' ? '🏦 PayOS' : '💵 COD'}
                    </Text>
                  </View>
                  <View className="flex-row justify-between items-center">
                    <Text className="text-xs text-gray-500">Thanh toán</Text>
                    <Text className={`text-xs font-bold ${order.payment_status === 'PAID' ? 'text-green-600' : 'text-amber-600'}`}>
                      {order.payment_status === 'PAID' ? '✓ Đã thanh toán' : '⏳ Chưa thanh toán'}
                    </Text>
                  </View>
                </View>

                {order.payment_method === 'PAYOS' && order.payment_status === 'UNPAID' && order.checkout_url && (
                  <TouchableOpacity
                    onPress={() => Linking.openURL(order.checkout_url)}
                    className="bg-indigo-50 border border-indigo-100 rounded-xl py-3 items-center flex-row justify-center mt-2"
                  >
                    <Ionicons name="open-outline" size={16} color="#4f46e5" style={{ marginRight: 6 }} />
                    <Text className="text-indigo-600 font-bold text-sm">Thanh toán ngay</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
