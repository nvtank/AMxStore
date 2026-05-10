import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

// Screens
import AuthScreen from '../screens/AuthScreen';
import HomeScreen from '../screens/HomeScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import CartScreen from '../screens/CartScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProductsScreen from '../screens/ProductsScreen';
import WishlistScreen from '../screens/WishlistScreen';
import PaymentScreen from '../screens/PaymentScreen';
import CompareScreen from '../screens/CompareScreen';

import CheckoutScreen from '../screens/CheckoutScreen';
import AiConsultantScreen from '../screens/AiConsultantScreen';
import ChatAssistantScreen from '../screens/ChatAssistantScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: any;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Products') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'Cart') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'Wishlist') {
            iconName = focused ? 'heart' : 'heart-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else if (route.name === 'AiConsultant') {
            iconName = focused ? 'bulb' : 'bulb-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#f3f4f6',
          elevation: 0,
          shadowOpacity: 0,
          height: 60,
          paddingBottom: 10,
          paddingTop: 10,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'Trang chủ' }}
      />

      <Tab.Screen
        name="Products"
        component={ProductsScreen}
        options={{ title: 'Sản phẩm' }}
      />

      <Tab.Screen
        name="AiConsultant"
        component={AiConsultantScreen}
        options={{
          title: 'AI Tư vấn',
        }}
      />

      <Tab.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{ title: 'Yêu thích' }}
      />

      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: 'Giỏ hàng' }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'Tài khoản' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
  onLogout: () => void;
}) {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : (
          <>
            <Stack.Screen
              name="MainTabs"
              component={MainTabNavigator}
            />

            <Stack.Screen
              name="ProductDetail"
              component={ProductDetailScreen}
            />

            <Stack.Screen
              name="Payment"
              component={PaymentScreen}
            />

            <Stack.Screen
              name="Checkout"
              component={CheckoutScreen}
            />

            <Stack.Screen
              name="Compare"
              component={CompareScreen}
            />

            <Stack.Screen
              name="ChatAssistant"
              component={ChatAssistantScreen}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}