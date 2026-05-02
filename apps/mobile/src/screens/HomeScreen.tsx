import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { logout } from '../services/auth';

export default function HomeScreen({ onLogout }: { onLogout: () => void }) {
  const handleLogout = () => {
    logout();
    onLogout();
  };

  return (
    <SafeAreaView className="flex-1 bg-white items-center justify-center">
      <Text className="text-2xl font-bold mb-8">Welcome to AMxStore!</Text>
      <TouchableOpacity
        className="bg-red-500 rounded-xl p-4 w-1/2 items-center"
        onPress={handleLogout}
      >
        <Text className="text-white font-bold">Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
