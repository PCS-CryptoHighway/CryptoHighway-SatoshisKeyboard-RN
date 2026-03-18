import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CaravanManagementStackParamList } from './types';
import CaravanManagementHomeScreen from '../screens/Admin/Caravan/CaravanManagementHomeScreen';
import StoreProductsListScreen from '../screens/Admin/Caravan/StoreProductsListScreen';
import StoreProductFormScreen from '../screens/Admin/Caravan/StoreProductFormScreen';
import TopUpsListScreen from '../screens/Admin/Caravan/TopUpsListScreen';
import TopUpFormScreen from '../screens/Admin/Caravan/TopUpFormScreen';
import CaravanItemsListScreen from '../screens/Admin/Caravan/CaravanItemsListScreen';
import CaravanItemFormScreen from '../screens/Admin/Caravan/CaravanItemFormScreen';

const CaravanManagementStack =
  createNativeStackNavigator<CaravanManagementStackParamList>();

export default function CaravanManagementNavigator() {
  return (
    <CaravanManagementStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      <CaravanManagementStack.Screen
        name="CaravanManagementHome"
        component={CaravanManagementHomeScreen}
      />
      <CaravanManagementStack.Screen
        name="StoreProductsList"
        component={StoreProductsListScreen}
      />
      <CaravanManagementStack.Screen
        name="StoreProductForm"
        component={StoreProductFormScreen}
      />
      <CaravanManagementStack.Screen
        name="TopUpsList"
        component={TopUpsListScreen}
      />
      <CaravanManagementStack.Screen
        name="TopUpForm"
        component={TopUpFormScreen}
      />
      <CaravanManagementStack.Screen
        name="CaravanItemsList"
        component={CaravanItemsListScreen}
      />
      <CaravanManagementStack.Screen
        name="CaravanItemForm"
        component={CaravanItemFormScreen}
      />
    </CaravanManagementStack.Navigator>
  );
}
