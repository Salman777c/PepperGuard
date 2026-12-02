import React from 'react';
import { Text, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ExploreScreen from '../screens/ExploreScreen';
import SignInScreen from '../screens/SignInScreen';
import RegisterScreen from '../screens/RegisterScreen';
import FertilizerCalculatorScreen from '../screens/FertilizerCalculatorScreen';
import PesticideCalculatorScreen from '../screens/PesticideCalculatorScreen';
import FarmingCalculatorScreen from '../screens/FarmingCalculatorScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ label, focused }) => {
  const icons = { Home: '🏠', History: '▶', Profile: '▶', Explore: '📋' };
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontSize: 20 }}>{icons[label]}</Text>
      <Text style={{
        fontSize: 11,
        color: focused ? '#fff' : '#888',
        fontWeight: focused ? '700' : '400',
        marginTop: 2,
      }}>{label}</Text>
    </View>
  );
};

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#1A1A2E',
          borderTopWidth: 0,
          height: 70,
          paddingBottom: 10,
          paddingTop: 6,
        },
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="Home" focused={focused} /> }} />
      <Tab.Screen name="History" component={HistoryScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="History" focused={focused} /> }} />
      <Tab.Screen name="Profile" component={ProfileScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="Profile" focused={focused} /> }} />
      <Tab.Screen name="Explore" component={ExploreScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon label="Explore" focused={focused} /> }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />
      <Stack.Screen name="SignIn" component={SignInScreen}
        options={{
          title: 'signin',
          headerStyle: { backgroundColor: '#1A1A2E' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '400', fontSize: 16 },
        }} />
      <Stack.Screen name="Register" component={RegisterScreen}
        options={{
          title: 'login',
          headerStyle: { backgroundColor: '#1A1A2E' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '400', fontSize: 16 },
        }} />
      <Stack.Screen name="FertilizerCalculator" component={FertilizerCalculatorScreen}
        options={{
          title: 'Fertilizer Calculator',
          headerStyle: { backgroundColor: '#fff' },
          headerTintColor: '#1A1A2E',
          headerTitleStyle: { fontWeight: '700', fontSize: 16 },
        }} />
      <Stack.Screen name="PesticideCalculator" component={PesticideCalculatorScreen}
        options={{
          title: 'Pesticide Calculator',
          headerStyle: { backgroundColor: '#fff' },
          headerTintColor: '#1A1A2E',
          headerTitleStyle: { fontWeight: '700', fontSize: 16 },
        }} />
      <Stack.Screen name="FarmingCalculator" component={FarmingCalculatorScreen}
        options={{
          title: 'Farming Calculator',
          headerStyle: { backgroundColor: '#fff' },
          headerTintColor: '#1A1A2E',
          headerTitleStyle: { fontWeight: '700', fontSize: 16 },
        }} />
    </Stack.Navigator>
  );
}