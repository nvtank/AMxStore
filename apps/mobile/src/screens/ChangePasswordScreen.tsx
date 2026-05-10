import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { changePassword, getStoredUser } from '../services/auth';

export default function ChangePasswordScreen({ navigation }: any) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setError('Vui lòng nhập đầy đủ thông tin');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu mới không khớp');
      return;
    }
    if (newPassword.length < 6) {
      setError('Mật khẩu mới phải có ít nhất 6 ký tự');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const user = await getStoredUser();
      if (!user?.email) throw new Error('Không tìm thấy thông tin người dùng');
      await changePassword(user.email, currentPassword, newPassword);
      Alert.alert('Thành công', 'Mật khẩu của bạn đã được thay đổi', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      setError(err.response?.data?.message || err?.message || 'Thay đổi mật khẩu thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 px-6"
      >
        <View className="flex-row items-center mt-4 mb-8">
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="w-10 h-10 items-center justify-center bg-gray-100 rounded-full"
          >
            <Ionicons name="arrow-back" size={24} color="#1e3a8a" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-blue-900 ml-4">Đổi mật khẩu</Text>
        </View>

        <View className="space-y-4">
          {error ? (
            <View className="bg-red-50 p-4 rounded-xl border border-red-100 mb-4">
              <Text className="text-red-500 text-center">{error}</Text>
            </View>
          ) : null}

          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">Mật khẩu hiện tại</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-base text-gray-800"
              placeholder="Mật khẩu hiện tại"
              secureTextEntry
              value={currentPassword}
              onChangeText={setCurrentPassword}
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">Mật khẩu mới</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-base text-gray-800"
              placeholder="Tối thiểu 6 ký tự"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-gray-700 mb-2">Xác nhận mật khẩu mới</Text>
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-base text-gray-800"
              placeholder="Nhập lại mật khẩu mới"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          <TouchableOpacity
            className={`bg-blue-600 rounded-2xl p-4 items-center mt-8 shadow-lg shadow-blue-600/30 ${loading ? 'opacity-70' : ''}`}
            onPress={handleChange}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-lg font-bold">Đổi mật khẩu</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
