import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';
import { logout as apiLogout } from '../services/auth';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [newArrivals, setNewArrivals] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any>(null);
  const [recLoading, setRecLoading] = useState(false);
  const navigation = useNavigation<any>();
  const { logout: authLogout } = useAuth();

  useEffect(() => {
    fetchData();
    fetchRecommendations();
  }, []);

  const fetchData = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        apiClient.get('/products', { params: { limit: 5, sortBy: 'createdAt', sortOrder: 'desc' } }),
        apiClient.get('/categories')
      ]);
      setNewArrivals(prodRes.data.data || prodRes.data);
      setCategories(catRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await apiClient.get('/products/recommendations-ai');
      console.log('AI recommendations SUCCESS:', res.data);
      setRecommendations(res.data);
    } catch (err: any) {
      console.log('--- AI RECOMMENDATION ERROR ---');
      console.log('STATUS:', err.response?.status);
      console.log('DATA:', err.response?.data);
      console.log('URL:', err.config?.url);
      console.error(err);
    } finally {
      setRecLoading(false);
    }
  };

  const handleLogout = async () => {
    await apiLogout();
    authLogout();
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Top Header */}
      <View className="px-5 pt-4 pb-3 flex-row justify-between items-center">
        <View className="flex-row items-center">
          <Image 
            source={require('../../assets/logo.png')} 
            className="w-10 h-10 rounded-xl mr-3" 
            style={{ resizeMode: 'contain' }}
          />
          <View>
            <Text className="text-xl font-black text-gray-900 tracking-tighter">AMxStore</Text>
            <Text className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Premium Badminton</Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleLogout} className="w-10 h-10 bg-gray-50 rounded-full items-center justify-center">
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        
        {/* Hero Banner */}
        <View className="px-5 mt-4">
          <View className="bg-blue-600 rounded-[30px] p-6 h-48 justify-center relative overflow-hidden shadow-xl shadow-blue-200">
            <View className="z-10">
              <Text className="text-white text-3xl font-black mb-1">SIÊU SALE</Text>
              <Text className="text-blue-100 text-sm font-medium mb-4">Giảm đến 50% toàn bộ vợt</Text>
              <TouchableOpacity 
                onPress={() => navigation.navigate('Products')}
                className="bg-white px-5 py-2.5 rounded-full self-start"
              >
                <Text className="text-blue-600 font-bold text-xs uppercase">Mua ngay</Text>
              </TouchableOpacity>
            </View>
            <Ionicons 
              name="flash" 
              size={120} 
              color="rgba(255,255,255,0.1)" 
              style={{ position: 'absolute', right: -20, bottom: -20 }} 
            />
          </View>
        </View>

        {/* Shop Stats */}
        <View className="flex-row px-5 mt-8 justify-between">
          {[
            { label: 'Sản phẩm', val: '500+', icon: 'cube-outline' },
            { label: 'Đánh giá', val: '4.9/5', icon: 'star-outline' },
            { label: 'Theo dõi', val: '12K', icon: 'people-outline' },
          ].map((s, i) => (
            <View key={i} className="items-center bg-gray-50 px-4 py-3 rounded-3xl border border-gray-100 min-w-[30%]">
              <Ionicons name={s.icon as any} size={18} color="#2563eb" className="mb-1" />
              <Text className="text-[13px] font-black text-gray-900">{s.val}</Text>
              <Text className="text-[9px] text-gray-400 font-bold uppercase">{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Category Section */}
        <View className="mt-10">
          <View className="flex-row justify-between items-end px-5 mb-5">
            <Text className="text-xl font-bold text-gray-900">Danh mục</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Products')}>
              <Text className="text-blue-600 font-bold text-xs">Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pl-5">
            {categories.map((cat) => (
              <TouchableOpacity 
                key={cat._id}
                className="items-center mr-6"
                onPress={() => navigation.navigate('Products', { category: cat._id })}
              >
                <View className="w-16 h-16 bg-blue-50 rounded-2xl items-center justify-center mb-2 border border-blue-100">
                  <Ionicons name="apps-outline" size={24} color="#2563eb" />
                </View>
                <Text className="text-[11px] font-bold text-gray-600">{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* AI Recommendations */}
        {(recLoading || (recommendations?.products && recommendations.products.length > 0)) && (
          <View className="mt-10">
            <View className="px-5 mb-5">
              <View className="flex-row items-center gap-2 mb-1">
                <View className="w-8 h-8 bg-indigo-600 rounded-xl items-center justify-center">
                  <Ionicons name="sparkles" size={16} color="#fff" />
                </View>
                <Text className="text-xl font-bold text-gray-900">Gợi ý dành riêng cho bạn</Text>
              </View>
              {recommendations?.reason && (
                <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-wider leading-4 mr-10" numberOfLines={2}>
                  {recommendations.reason}
                </Text>
              )}
            </View>


            {recLoading ? (
              <View className="mx-5 bg-indigo-50/50 rounded-[30px] p-8 items-center border border-indigo-100 border-dashed">
                <ActivityIndicator size="small" color="#4f46e5" />
                <Text className="text-indigo-600 text-[10px] font-bold mt-4 uppercase tracking-widest">AI đang phân tích sở thích của bạn...</Text>
              </View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pl-5">
                {recommendations?.products?.map((item: any) => (
                  <TouchableOpacity 
                    key={item._id}
                    onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
                    className="mr-5 bg-indigo-50/30 rounded-[35px] p-3 border border-indigo-100 w-48 shadow-sm"
                  >
                    <Image 
                      source={{ uri: item.image_url }} 
                      className="w-full aspect-square rounded-[25px] mb-3 bg-white" 
                    />
                    <View className="bg-indigo-600 self-start px-2 py-0.5 rounded-full mb-2">
                      <Text className="text-[7px] text-white font-black uppercase tracking-tighter">AI Recommended</Text>
                    </View>
                    <Text className="text-[9px] text-gray-400 font-bold uppercase">{item.brand}</Text>
                    <Text className="text-[12px] font-bold text-gray-900 mt-0.5" numberOfLines={1}>{item.name}</Text>
                    <Text className="text-[14px] font-black text-indigo-600 mt-2">{formatPrice(item.price)}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        )}

        {/* New Arrivals Horizontal Scroll */}
        <View className="mt-10">
          <View className="flex-row justify-between items-end px-5 mb-5">
            <View>
              <Text className="text-xl font-bold text-gray-900">Hàng mới về</Text>
              <Text className="text-gray-400 text-[10px] uppercase font-bold mt-1 tracking-wider">Sản phẩm vừa cập bến shop</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Products')}>
              <Ionicons name="arrow-forward-circle" size={28} color="#2563eb" />
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="pl-5">
            {newArrivals.map((item) => (
              <TouchableOpacity 
                key={item._id}
                onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
                className="mr-5 bg-white rounded-3xl p-3 border border-gray-100 shadow-sm w-44"
              >
                <Image 
                  source={{ uri: item.image_url }} 
                  className="w-full aspect-square rounded-2xl mb-3 bg-gray-50" 
                />
                <Text className="text-[10px] text-gray-400 font-bold uppercase">{item.brand}</Text>
                <Text className="text-[13px] font-bold text-gray-900 mt-0.5" numberOfLines={1}>{item.name}</Text>
                <Text className="text-sm font-black text-blue-600 mt-2">{formatPrice(item.price)}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Features / Why us */}
        <View className="mx-5 mt-12 bg-gray-900 rounded-[35px] p-8">
          <Text className="text-white text-xl font-bold mb-6">Tại sao chọn AMxStore?</Text>
          <View className="space-y-5">
            {[
              { t: 'Hàng chính hãng', d: 'Cam kết 100% chính hãng từ các thương hiệu lớn.', i: 'shield-checkmark-outline' },
              { t: 'Giao hàng hỏa tốc', d: 'Nhận hàng trong 2h tại khu vực nội thành.', i: 'paper-plane-outline' },
              { t: 'Bảo hành uy tín', d: 'Hỗ trợ đổi trả và bảo hành lên đến 12 tháng.', i: 'refresh-circle-outline' },
            ].map((f, i) => (
              <View key={i} className="flex-row items-center mb-4">
                <View className="w-10 h-10 bg-white/10 rounded-full items-center justify-center mr-4">
                  <Ionicons name={f.i as any} size={20} color="#fff" />
                </View>
                <View className="flex-1">
                  <Text className="text-white font-bold text-sm">{f.t}</Text>
                  <Text className="text-gray-400 text-xs mt-0.5">{f.d}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Footer Contact */}
        <View className="mt-12 px-5 items-center">
          <Text className="text-gray-400 text-[10px] font-bold uppercase tracking-[3px] mb-2">Liên hệ với chúng tôi</Text>
          <View className="flex-row gap-6">
            <Ionicons name="logo-facebook" size={24} color="#3b5998" />
            <Ionicons name="logo-instagram" size={24} color="#c13584" />
            <Ionicons name="logo-whatsapp" size={24} color="#25d366" />
          </View>
        </View>

      </ScrollView>

    </SafeAreaView>
  );
}
