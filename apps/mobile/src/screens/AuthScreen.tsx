import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { login, register as registerUser } from '../services/auth';

import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login: authLogin } = useAuth();

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setError('');
  };

  const handleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await registerUser(email, password, name);
      }
      authLogin();
    } catch (err: any) {
      // Log chi tiết để debug
      console.log('=== AUTH ERROR ===');
      console.log('Message:', err?.message);
      console.log('Response status:', err?.response?.status);
      console.log('Response data:', JSON.stringify(err?.response?.data));
      console.log('Code:', err?.code);
      setError(err.response?.data?.message || err?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = () => {
    console.log('Google Auth');
  };

  const handleGithubAuth = () => {
    console.log('Github Auth');
  };
  
  return (
    <SafeAreaView className="flex-1 bg-blue-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-center p-5"
      >
        <View className="bg-white rounded-3xl p-6 shadow-xl shadow-blue-500/10 elevation-md">
          <Text className="text-3xl font-bold text-blue-900 mb-2 text-center">
            {isLogin ? 'Log In' : 'Sign Up'}
          </Text>
          <Text className="text-[15px] text-gray-500 mb-6 text-center">
            {isLogin
              ? 'Welcome back!'
              : 'Create a new account to get started.'}
          </Text>

          {error ? (
            <Text className="text-red-500 text-center mb-4">{error}</Text>
          ) : null}

          <View className="mb-6">
            {!isLogin && (
              <TextInput
                className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4 text-base text-gray-800"
                placeholder="Full Name"
                placeholderTextColor="#a0aec0"
                value={name}
                onChangeText={setName}
              />
            )}
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4 text-base text-gray-800"
              placeholder="Email"
              placeholderTextColor="#a0aec0"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
            <TextInput
              className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4 text-base text-gray-800"
              placeholder="Password"
              placeholderTextColor="#a0aec0"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {isLogin && (
              <TouchableOpacity className="self-end mb-6">
                <Text className="text-blue-600 text-sm font-semibold">
                  Forgot password?
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              className={`bg-blue-600 rounded-xl p-4 items-center shadow-lg shadow-blue-600/30 elevation-sm ${loading ? 'opacity-70' : ''}`}
              onPress={handleAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white text-base font-bold">
                  {isLogin ? 'Log In' : 'Sign Up'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View className="flex-row items-center mb-6">
            <View className="flex-1 h-[1px] bg-gray-200" />
            <Text className="text-gray-400 px-4 text-sm">Or continue with</Text>
            <View className="flex-1 h-[1px] bg-gray-200" />
          </View>

          <View className="flex-row justify-between mb-8">
            <TouchableOpacity
              className="flex-1 flex-row items-center justify-center bg-white border border-gray-200 rounded-xl p-3.5 mx-2"
              onPress={handleGoogleAuth}
            >
              <Text className="text-gray-700 text-[15px] font-semibold ml-2">
                Google
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-1 flex-row items-center justify-center bg-white border border-gray-200 rounded-xl p-3.5 mx-2"
              onPress={handleGithubAuth}
            >
              <Text className="text-gray-700 text-[15px] font-semibold ml-2">
                GitHub
              </Text>
            </TouchableOpacity>
          </View>

          <View className="flex-row justify-center items-center">
            <Text className="text-gray-500 text-[15px]">
              {isLogin ? "Don't have an account? " : 'Already have an account? '}
            </Text>
            <TouchableOpacity onPress={toggleAuthMode}>
              <Text className="text-blue-600 text-[15px] font-bold">
                {isLogin ? 'Sign up now' : 'Log in'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
