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
  SafeAreaView,
} from 'react-native';
import apiClient from '../services/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ProductDetailScreen({ route, navigation }: any) {
  const { productId } = route.params;
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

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

  const addToCart = async () => {
    try {
      await apiClient.post('/cart/add', { productId, quantity });
      // Show success feedback
    } catch (err) {
      console.error(err);
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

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
                className="px-4 py-3"
              >
                <Text className="text-lg font-medium">-</Text>
              </TouchableOpacity>
              <Text className="px-4 py-3 font-medium border-x border-gray-200 min-w-[50px] text-center">
                {quantity}
              </Text>
              <TouchableOpacity
                onPress={() => setQuantity(Math.min(product.stock || 99, quantity + 1))}
                className="px-4 py-3"
              >
                <Text className="text-lg font-medium">+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View className="border-t border-gray-100 p-4 flex-row gap-3">
        <TouchableOpacity
          onPress={addToCart}
          disabled={product.stock <= 0}
          className={`flex-1 rounded-xl py-4 items-center ${
            product.stock <= 0 ? 'bg-gray-300' : 'bg-blue-600'
          }`}
        >
          <Text className="text-white font-bold text-base">
            {product.stock <= 0 ? 'Hết hàng' : '🛒 Thêm vào giỏ hàng'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
