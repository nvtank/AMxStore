import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const SKILL_LEVELS = ['Mới chơi', 'Trung bình', 'Khá', 'Chuyên nghiệp'];
const PLAY_STYLES = ['Tấn công', 'Phòng thủ', 'Cân bằng', 'Phản tạt/Linh hoạt'];
const WRIST_STRENGTHS = ['Yếu', 'Trung bình', 'Khẻo/Tốt'];

export default function AiConsultantScreen() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const navigation = useNavigation<any>();

  const [form, setForm] = useState({
    skillLevel: 'Mới chơi',
    playStyle: 'Cân bằng',
    wristStrength: 'Trung bình',
  });

  const handleNext = () => {
    if (step < 3) setStep(step + 1);
    else getConsultation();
  };

  const getConsultation = async () => {
    setLoading(true);
    try {
      const res = await apiClient.post('/products/ai-consultant', form);
      setResult(res.data);
      setStep(4); // Result step
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const renderOption = (options: string[], field: string) => (
    <View className="flex-row flex-wrap gap-3 mt-4">
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          onPress={() => setForm({ ...form, [field]: opt })}
          className={`px-5 py-3 rounded-2xl border-2 ${
            (form as any)[field] === opt 
              ? 'border-indigo-600 bg-indigo-50' 
              : 'border-gray-100 bg-white'
          }`}
        >
          <Text className={`font-bold ${
            (form as any)[field] === opt ? 'text-indigo-600' : 'text-gray-500'
          }`}>
            {opt}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-5 py-4 border-b border-gray-50 flex-row items-center">
        {step > 1 && step < 4 && (
          <TouchableOpacity onPress={() => setStep(step - 1)} className="mr-3">
            <Ionicons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
        )}
        <Text className="text-xl font-black text-gray-900">AI Tư vấn Vợt</Text>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}>
        {step < 4 && (
          <View className="px-6 pt-8">
            <View className="flex-row mb-8">
              {[1, 2, 3].map((s) => (
                <View 
                  key={s} 
                  className={`h-1.5 flex-1 rounded-full mr-2 ${s <= step ? 'bg-indigo-600' : 'bg-gray-100'}`} 
                />
              ))}
            </View>

            {step === 1 && (
              <View>
                <Text className="text-2xl font-black text-gray-900 leading-8">Trình độ chơi của bạn như thế nào?</Text>
                <Text className="text-gray-400 mt-2 font-medium">Điều này giúp AI chọn loại vợt có độ cứng và trợ lực phù hợp.</Text>
                {renderOption(SKILL_LEVELS, 'skillLevel')}
              </View>
            )}

            {step === 2 && (
              <View>
                <Text className="text-2xl font-black text-gray-900 leading-8">Lối chơi sở trường của bạn là gì?</Text>
                <Text className="text-gray-400 mt-2 font-medium">Tấn công cần vợt nặng đầu, phòng thủ cần vợt linh hoạt.</Text>
                {renderOption(PLAY_STYLES, 'playStyle')}
              </View>
            )}

            {step === 3 && (
              <View>
                <Text className="text-2xl font-black text-gray-900 leading-8">Lực cổ tay của bạn ở mức nào?</Text>
                <Text className="text-gray-400 mt-2 font-medium">Vợt cứng yêu cầu cổ tay khỏe để phát huy tối đa sức mạnh.</Text>
                {renderOption(WRIST_STRENGTHS, 'wristStrength')}
              </View>
            )}

            <TouchableOpacity
              onPress={handleNext}
              disabled={loading}
              className="mt-12 bg-indigo-600 py-5 rounded-[25px] items-center shadow-xl shadow-indigo-200"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-black uppercase tracking-widest">
                  {step === 3 ? 'Bắt đầu tư vấn' : 'Tiếp theo'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {step === 4 && result && (
          <View className="px-5 pt-6">
            <View className="bg-indigo-600 rounded-[35px] p-8 mb-8 relative overflow-hidden">
              <View className="z-10">
                <Ionicons name="sparkles" size={32} color="#fff" className="mb-4" />
                <Text className="text-white text-xl font-bold mb-3">Kết quả tư vấn AI</Text>
                <Text className="text-indigo-100 leading-6 font-medium">{result.reason}</Text>
              </View>
              <Ionicons 
                name="bulb-outline" 
                size={150} 
                color="rgba(255,255,255,0.1)" 
                style={{ position: 'absolute', right: -30, bottom: -30 }} 
              />
            </View>

            <Text className="text-lg font-bold text-gray-900 mb-5">Sản phẩm phù hợp nhất</Text>
            {result.products.map((item: any) => (
              <TouchableOpacity
                key={item._id}
                onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
                className="flex-row bg-white rounded-3xl p-4 mb-4 border border-gray-100 shadow-sm items-center"
              >
                <Image source={{ uri: item.image_url }} className="w-20 h-20 rounded-2xl bg-gray-50" />
                <View className="flex-1 ml-4">
                  <Text className="text-[10px] text-gray-400 font-bold uppercase">{item.brand}</Text>
                  <Text className="text-md font-bold text-gray-900" numberOfLines={1}>{item.name}</Text>
                  <Text className="text-indigo-600 font-black mt-1">{formatPrice(item.price)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#ddd" />
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              onPress={() => setStep(1)}
              className="mt-6 border-2 border-indigo-600 py-4 rounded-[25px] items-center"
            >
              <Text className="text-indigo-600 font-bold">Thử tư vấn lại</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
