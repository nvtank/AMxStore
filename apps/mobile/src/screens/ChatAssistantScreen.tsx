import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';

type Message = {
  id: string;
  text: string;
  isBot: boolean;
  options?: string[];
  products?: any[];
};

export default function ChatAssistantScreen({ navigation }: any) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // User preferences collected during chat
  const [preferences, setPreferences] = useState({
    level: '',
    style: '',
    price: '',
  });

  useEffect(() => {
    // Initial greeting
    addBotMessage('Chào bạn! Mình là Trợ lý AMx 🏸. Mình có thể giúp bạn tìm ra cây vợt chân ái. Bạn đang ở trình độ nào?', [
      'Mới tập chơi',
      'Phong trào (1-3 năm)',
      'Chuyên nghiệp',
    ]);
  }, []);

  const addBotMessage = (text: string, options?: string[], products?: any[]) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), text, isBot: true, options, products },
    ]);
  };

  const addUserMessage = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), text, isBot: false },
    ]);
  };

  const handleOptionSelect = (option: string, messageIndex: number) => {
    // Remove options from the current bot message so they can't be clicked again
    setMessages((prev) => {
      const newMessages = [...prev];
      newMessages[messageIndex] = { ...newMessages[messageIndex], options: [] };
      return newMessages;
    });

    addUserMessage(option);

    setTimeout(() => {
      processAnswer(option);
    }, 600);
  };

  const processAnswer = async (answer: string) => {
    if (['Mới tập chơi', 'Phong trào (1-3 năm)', 'Chuyên nghiệp'].includes(answer)) {
      setPreferences((prev) => ({ ...prev, level: answer }));
      addBotMessage('Tuyệt vời! Lối chơi sở trường của bạn là gì?', [
        'Thiên công (Đập cháy sân)',
        'Công thủ toàn diện',
        'Phản tạt, phòng thủ',
      ]);
    } else if (['Thiên công (Đập cháy sân)', 'Công thủ toàn diện', 'Phản tạt, phòng thủ'].includes(answer)) {
      setPreferences((prev) => ({ ...prev, style: answer }));
      addBotMessage('Ngân sách dự kiến của bạn khoảng bao nhiêu?', [
        'Dưới 1 triệu',
        'Từ 1 - 2.5 triệu',
        'Trên 2.5 triệu',
      ]);
    } else if (['Dưới 1 triệu', 'Từ 1 - 2.5 triệu', 'Trên 2.5 triệu'].includes(answer)) {
      setPreferences((prev) => {
        const finalPrefs = { ...prev, price: answer };
        findRackets(finalPrefs);
        return finalPrefs;
      });
    }
  };

  const findRackets = async (prefs: any) => {
    setLoadingProducts(true);
    addBotMessage('Đang phân tích dữ liệu kho vợt để tìm ra cây phù hợp nhất với bạn... 🔍');
    
    try {
      const res = await apiClient.get('/products');
      const allProducts = res.data?.data || res.data?.products || [];
      
      let scoredProducts = allProducts.map((p: any) => {
        let score = 0;
        
        // 1. Phân tích trình độ (Độ cứng đũa & Trọng lượng)
        const flex = (p.shaft_flexibility || '').toLowerCase();
        const weight = (p.weight || '').toUpperCase();
        
        if (prefs.level === 'Mới tập chơi') {
           if (flex.includes('dẻo') || flex.includes('trung bình') || flex.includes('flexible')) score += 2;
           if (weight.includes('4U') || weight.includes('5U') || weight.includes('F')) score += 2;
        } else if (prefs.level === 'Phong trào (1-3 năm)') {
           if (flex.includes('trung bình') || flex.includes('medium') || flex.includes('cứng')) score += 2;
           if (weight.includes('3U') || weight.includes('4U')) score += 2;
        } else if (prefs.level === 'Chuyên nghiệp') {
           if (flex.includes('cứng') || flex.includes('stiff') || flex.includes('siêu cứng')) score += 3;
           if (weight.includes('2U') || weight.includes('3U')) score += 2;
        }

        // 2. Phân tích lối chơi (Điểm cân bằng & Dòng vợt)
        const bpStr = p.balance_point || '';
        const bpMatch = bpStr.match(/\d+/);
        const bp = bpMatch ? parseInt(bpMatch[0]) : 290; // Default even balance
        const desc = (p.description || '').toLowerCase() + ' ' + (p.name || '').toLowerCase();

        if (prefs.style === 'Thiên công (Đập cháy sân)') {
           if (bp > 295 || bpStr.toLowerCase().includes('nặng đầu') || bpStr.toLowerCase().includes('head heavy')) score += 3;
           if (desc.includes('thiên công') || desc.includes('đập') || desc.includes('smash') || desc.includes('astrox') || desc.includes('thruster')) score += 2;
        } else if (prefs.style === 'Công thủ toàn diện') {
           if ((bp >= 285 && bp <= 295) || bpStr.toLowerCase().includes('cân bằng') || bpStr.toLowerCase().includes('even')) score += 3;
           if (desc.includes('toàn diện') || desc.includes('công thủ') || desc.includes('arcsaber') || desc.includes('brave sword')) score += 2;
        } else if (prefs.style === 'Phản tạt, phòng thủ') {
           if (bp < 285 || bpStr.toLowerCase().includes('nhẹ đầu') || bpStr.toLowerCase().includes('head light')) score += 3;
           if (desc.includes('phản tạt') || desc.includes('phòng thủ') || desc.includes('thủ') || desc.includes('nanoflare') || desc.includes('drive')) score += 2;
        }

        // 3. Phân tích giá tiền (Yếu tố quyết định)
        const price = p.sale_price || p.price || 0;
        if (prefs.price === 'Dưới 1 triệu') {
           if (price <= 1000000) score += 5; // Trọng số cao nhất cho giá tiền
           else score -= 3; // Trừ điểm nếu vượt quá ngân sách
        } else if (prefs.price === 'Từ 1 - 2.5 triệu') {
           if (price > 1000000 && price <= 2500000) score += 5;
           else if (price <= 1000000) score += 1;
           else score -= 3;
        } else if (prefs.price === 'Trên 2.5 triệu') {
           if (price > 2500000) score += 5;
           else score += 1;
        }

        return { ...p, matchScore: score };
      });

      // Lọc bỏ những sản phẩm điểm quá thấp hoặc âm
      scoredProducts = scoredProducts.filter((p: any) => p.matchScore > 0);
      
      // Sắp xếp theo điểm giảm dần
      scoredProducts.sort((a: any, b: any) => b.matchScore - a.matchScore);
      
      // Lấy top 3 vợt phù hợp nhất
      let recommended = scoredProducts.slice(0, 3);
      
      // Nếu không tìm thấy, lấy top 3 sản phẩm trending/random làm fallback
      if (recommended.length === 0) {
        recommended = allProducts.slice(0, 3);
      }
      
      setTimeout(() => {
        setMessages((prev) => prev.filter(m => !m.text.includes('Đang phân tích')));
        setLoadingProducts(false);
        addBotMessage(`Dựa trên các tiêu chí:\n- Trình độ: ${prefs.level}\n- Lối chơi: ${prefs.style}\n- Ngân sách: ${prefs.price}\n\nMình đã tính toán và đề xuất ${recommended.length} cây vợt cực kỳ phù hợp (độ match cao nhất) dành riêng cho bạn:`, undefined, recommended);
        
        setTimeout(() => {
          addBotMessage('Bạn có ưng ý với lựa chọn này không, hay muốn tìm với tiêu chí khác?', ['Tìm lại từ đầu']);
        }, 1500);
      }, 1500);

    } catch (error) {
      setLoadingProducts(false);
      addBotMessage('Xin lỗi, hệ thống lấy dữ liệu đang bận. Vui lòng thử lại sau.');
    }
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const renderMessage = ({ item, index }: { item: Message; index: number }) => {
    if (item.text === 'Tìm lại từ đầu' && !item.isBot) {
        // Special case to handle restart
        setTimeout(() => {
            setMessages([]);
            setPreferences({ level: '', style: '', price: '' });
            addBotMessage('Chào bạn! Mình là Trợ lý AMx 🏸. Mình có thể giúp bạn tìm ra cây vợt chân ái. Bạn đang ở trình độ nào?', [
                'Mới tập chơi',
                'Phong trào (1-3 năm)',
                'Chuyên nghiệp',
              ]);
        }, 10);
        return null;
    }

    return (
      <View className={`mb-4 ${item.isBot ? 'items-start' : 'items-end'}`}>
        <View className={`max-w-[80%] rounded-2xl p-3 ${item.isBot ? 'bg-white border border-gray-100 shadow-sm' : 'bg-blue-600'}`}>
          <Text className={`text-base ${item.isBot ? 'text-gray-800' : 'text-white'}`}>
            {item.text}
          </Text>
        </View>

        {/* Options */}
        {item.options && item.options.length > 0 && (
          <View className="mt-2 flex-row flex-wrap gap-2">
            {item.options.map((opt) => (
              <TouchableOpacity
                key={opt}
                onPress={() => handleOptionSelect(opt, index)}
                className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-full"
              >
                <Text className="text-blue-700 font-medium">{opt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Product Recommendations */}
        {item.products && item.products.length > 0 && (
          <FlatList
            horizontal
            data={item.products}
            keyExtractor={(p) => p._id}
            showsHorizontalScrollIndicator={false}
            className="mt-3"
            renderItem={({ item: p }) => (
              <TouchableOpacity
                onPress={() => navigation.navigate('ProductDetail', { productId: p._id })}
                className="bg-white rounded-2xl w-40 mr-3 border border-gray-100 shadow-sm overflow-hidden"
              >
                <Image source={{ uri: p.image_url }} className="w-full h-32 bg-gray-50" resizeMode="contain" />
                <View className="p-3">
                  <Text className="text-xs text-blue-600 font-bold mb-1" numberOfLines={1}>{p.brand}</Text>
                  <Text className="font-bold text-gray-900 text-sm mb-1 h-10" numberOfLines={2}>{p.name}</Text>
                  <Text className="text-red-600 font-bold text-sm">{formatPrice(p.sale_price || p.price)}</Text>
                </View>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100 shadow-sm">
        <TouchableOpacity onPress={() => navigation.goBack()} className="p-2 mr-2">
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mr-3">
          <Text className="text-xl">🤖</Text>
        </View>
        <View>
          <Text className="text-lg font-bold text-gray-900">Trợ lý AMx</Text>
          <Text className="text-xs text-green-500 font-medium">● Đang trực tuyến</Text>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={{ padding: 16 }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
      />
      
      {loadingProducts && (
        <View className="p-4 items-center">
          <ActivityIndicator color="#2563eb" />
        </View>
      )}
    </SafeAreaView>
  );
}
