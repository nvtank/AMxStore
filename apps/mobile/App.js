import './global.css';

import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import AuthScreen from './src/screens/AuthScreen';

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <AuthScreen />
    </View>
  );
}
