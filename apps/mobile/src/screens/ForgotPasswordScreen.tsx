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
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../services/api';

export default function ForgotPasswordScreen() {
  const navigation = useNavigation();
  const [step, setStep] = useState(1); // 1: Email, 2: OTP + New Pass
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRequestCode = async () => {
    if (!email) {
      setError('Vui lòng nhập email');
      return;
    }

    setError('');
    setLoading(true);
    try {
      await apiClient.post('/auth/request-reset-password', { email });
      Alert.alert('Thành công', 'Mã xác nhận đã được gửi tới email của bạn.');
      setStep(2);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Không thể gửi mã xác nhận';
      setError(msg);
      Alert.alert('Lỗi', msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!code || !newPassword || !confirmPassword) {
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
      await apiClient.post('/auth/reset-password', {
        email,
        code,
        newPassword,
      });
      Alert.alert('Thành công', 'Mật khẩu của bạn đã được đặt lại!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Đặt lại mật khẩu thất bại');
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
            onPress={() => step === 2 ? setStep(1) : navigation.goBack()}
            className="w-10 h-10 items-center justify-center bg-gray-100 rounded-full"
          >
            <Ionicons name="arrow-back" size={24} color="#1e3a8a" />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-blue-900 ml-4">
            Quên Mật Khẩu
          </Text>
        </View>

        <View className="space-y-4">
          {error ? (
            <View className="bg-red-50 p-4 rounded-xl border border-red-100 mb-4">
              <Text className="text-red-500 text-center">{error}</Text>
            </View>
          ) : null}

          {step === 1 ? (
            <>
              <Text className="text-gray-500 mb-2">
                Nhập email của bạn để nhận mã xác nhận đặt lại mật khẩu.
              </Text>
              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-2">Email</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-base text-gray-800"
                  placeholder="your@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
              <TouchableOpacity
                className={`bg-blue-600 rounded-2xl p-4 items-center mt-8 shadow-lg shadow-blue-600/30 ${loading ? 'opacity-70' : ''}`}
                onPress={handleRequestCode}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white text-lg font-bold">Gửi mã xác nhận</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text className="text-gray-500 mb-2">
                Nhập mã xác nhận đã được gửi tới email {email} và đặt mật khẩu mới.
              </Text>

              <View>
                <Text className="text-sm font-semibold text-gray-700 mb-2">Mã xác nhận (6 số)</Text>
                <TextInput
                  className="bg-gray-50 border border-gray-200 rounded-2xl p-4 text-base text-gray-800"
                  placeholder="123456"
                  keyboardType="number-pad"
                  maxLength={6}
                  value={code}
                  onChangeText={setCode}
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
                onPress={handleResetPassword}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white text-lg font-bold">Đặt lại mật khẩu</Text>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity 
                onPress={() => setStep(1)}
                className="items-center mt-4"
              >
                <Text className="text-blue-600 font-semibold text-sm">Gửi lại mã xác nhận</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
