import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';
import { useAuth } from '../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProductDetailScreen({ route, navigation }: any) {
  const { productId } = route.params;
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    fetchProduct();
    if (isAuthenticated) {
      checkWishlist();
    }
  }, [productId, isAuthenticated]);

  const fetchProduct = async () => {
    try {
      const res = await apiClient.get(`/products/${productId}`);
      setProduct(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkWishlist = async () => {
    try {
      const res = await apiClient.get('/wishlist');
      const inWishlist = res.data?.products?.some((p: any) => p._id === productId);
      setIsWishlisted(inWishlist);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleWishlist = async () => {
    if (!isAuthenticated) {
      Alert.alert('Đăng nhập', 'Vui lòng đăng nhập để sử dụng tính năng này');
      return;
    }
    try {
      await apiClient.post(`/wishlist/toggle/${productId}`);
      setIsWishlisted(!isWishlisted);
      Alert.alert(
        'Thành công',
        !isWishlisted ? 'Đã thêm vào danh sách yêu thích' : 'Đã xóa khỏi danh sách yêu thích'
      );
    } catch (err) {
      Alert.alert('Lỗi', 'Không thể thao tác');
    }
  };

  const addToCart = async () => {
    if (!isAuthenticated) {
      Alert.alert('Đăng nhập', 'Vui lòng đăng nhập để thêm vào giỏ hàng');
      return;
    }
    try {
      await apiClient.post('/cart/add', { productId, quantity });
      Alert.alert('Thành công', 'Đã thêm sản phẩm vào giỏ hàng!');
    } catch (err: any) {
      Alert.alert('Lỗi', err.response?.data?.message || 'Không thể thêm vào giỏ hàng');
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      Alert.alert('Đăng nhập', 'Vui lòng đăng nhập để mua hàng');
      return;
    }
    try {
      setLoading(true);
      // 1. Thêm vào giỏ hàng
      await apiClient.post('/cart/add', { productId, quantity });
      // 2. Lấy thông tin giỏ hàng mới nhất
      const res = await apiClient.get('/cart');
      // 3. Chuyển sang màn hình Checkout
      navigation.navigate('Checkout', { 
        cart: res.data, 
        paymentMethod: 'PAYOS',
        discountAmount: 0 
      });
    } catch (err: any) {
      Alert.alert('Lỗi', err.response?.data?.message || 'Không thể tiến hành mua hàng');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563eb" />
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-white">
        <Text className="text-gray-500">Không tìm thấy sản phẩm</Text>
      </SafeAreaView>
    );
  }

  const images = product.images?.length > 0
    ? product.images
    : [product.image_url || 'https://via.placeholder.com/400'];

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-100">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-gray-900 line-clamp-1 flex-1 text-center px-4" numberOfLines={1}>
          {product.name}
        </Text>
        <TouchableOpacity onPress={toggleWishlist} className="p-2">
          <Ionicons 
            name={isWishlisted ? "heart" : "heart-outline"} 
            size={24} 
            color={isWishlisted ? "#ef4444" : "#374151"} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView>
        {/* Image Carousel */}
        <FlatList
          ref={flatListRef}
          data={images}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
            setActiveImageIndex(index);
          }}
          renderItem={({ item }) => (
            <Image
              source={{ uri: item }}
              style={{ width: SCREEN_WIDTH, height: SCREEN_WIDTH }}
              resizeMode="contain"
            />
          )}
          keyExtractor={(_, index) => String(index)}
        />

        {/* Image Dots */}
        {images.length > 1 && (
          <View className="flex-row justify-center py-3 gap-2">
            {images.map((_: any, index: number) => (
              <View
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === activeImageIndex ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </View>
        )}

        {/* Product Info */}
        <View className="p-5">
          <Text className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">
            {product.brand}
          </Text>
          <Text className="text-2xl font-bold text-gray-900 mb-2">{product.name}</Text>

          {/* Rating */}
          {product.averageRating > 0 && (
            <Text className="text-sm text-gray-500 mb-3">
              ⭐ {product.averageRating} ({product.reviewCount} đánh giá)
            </Text>
          )}

          {/* Price */}
          <View className="flex-row items-center gap-3 mb-4">
            {product.sale_price ? (
              <>
                <Text className="text-2xl font-bold text-red-600">{formatPrice(product.sale_price)}</Text>
                <Text className="text-base text-gray-400 line-through">{formatPrice(product.price)}</Text>
              </>
            ) : (
              <Text className="text-2xl font-bold text-gray-900">{formatPrice(product.price)}</Text>
            )}
          </View>

          {/* Description */}
          {product.description && (
            <Text className="text-gray-600 text-sm leading-5 mb-4">{product.description}</Text>
          )}

          {/* Specs */}
          <Text className="font-bold text-gray-900 text-base mb-3">Thông số kỹ thuật</Text>
          <View className="flex-row flex-wrap gap-2 mb-6">
            {[
              { label: 'Trọng lượng', value: product.weight },
              { label: 'Cán', value: product.grip_size },
              { label: 'Cân bằng', value: product.balance_point },
              { label: 'Đũa', value: product.shaft_flexibility },
              { label: 'Căng tối đa', value: product.max_tension ? `${product.max_tension}lbs` : null },
            ].filter(s => s.value).map(spec => (
              <View key={spec.label} className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                <Text className="text-xs text-gray-500">{spec.label}</Text>
                <Text className="text-sm font-semibold text-gray-900">{spec.value}</Text>
              </View>
            ))}
          </View>

          {/* Quantity */}
          <View className="flex-row items-center gap-4 mb-4">
            <Text className="font-medium text-gray-700">Số lượng:</Text>
            <View className="flex-row items-center border border-gray-200 rounded-xl overflow-hidden">
              <TouchableOpacity
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-3 bg-gray-50 active:bg-gray-100"
              >
                <Text className="text-lg font-medium text-gray-700">-</Text>
              </TouchableOpacity>
              <Text className="px-4 py-3 font-medium border-x border-gray-200 min-w-[50px] text-center text-gray-900">
                {quantity}
              </Text>
              <TouchableOpacity
                onPress={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
                className="px-4 py-3 bg-gray-50 active:bg-gray-100"
              >
                <Text className="text-lg font-medium text-gray-700">+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View className="border-t border-gray-100 p-4 flex-row gap-3 bg-white">
        <TouchableOpacity
          onPress={() => navigation.navigate('Compare', { baseProductId: product._id })}
          className="w-14 h-14 rounded-2xl items-center justify-center border border-gray-200 bg-gray-50"
        >
          <Ionicons name="git-compare-outline" size={24} color="#4b5563" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={addToCart}
          disabled={product.stock <= 0}
          className={`w-14 h-14 rounded-2xl items-center justify-center border border-blue-600 ${
            product.stock <= 0 ? 'bg-gray-100 border-gray-200' : 'bg-blue-50'
          }`}
        >
          <Ionicons 
            name="cart-outline" 
            size={24} 
            color={product.stock <= 0 ? "#9ca3af" : "#2563eb"} 
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleBuyNow}
          disabled={product.stock <= 0}
          className={`flex-1 rounded-2xl py-4 items-center justify-center shadow-lg ${
            product.stock <= 0 ? 'bg-gray-300' : 'bg-blue-600'
          }`}
        >
          <Text className="text-white font-bold text-lg">
            {product.stock <= 0 ? 'Hết hàng' : 'Mua ngay'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
