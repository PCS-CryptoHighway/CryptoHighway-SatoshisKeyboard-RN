import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ItemManagementStackParamList } from './types';
import ItemManagementHomeScreen from '../screens/Admin/Items/ItemManagementHomeScreen';
import ItemListScreen from '../screens/Admin/Items/ItemListScreen';
import ItemFormScreen from '../screens/Admin/Items/ItemFormScreen';
import CategoryListScreen from '../screens/Admin/Items/CategoryListScreen';
import CategoryFormScreen from '../screens/Admin/Items/CategoryFormScreen';

const ItemManagementStack =
  createNativeStackNavigator<ItemManagementStackParamList>();

export default function ItemManagementNavigator() {
  return (
    <ItemManagementStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      <ItemManagementStack.Screen
        name="ItemManagementHome"
        component={ItemManagementHomeScreen}
      />
      <ItemManagementStack.Screen name="ItemList" component={ItemListScreen} />
      <ItemManagementStack.Screen name="ItemForm" component={ItemFormScreen} />
      <ItemManagementStack.Screen
        name="CategoryList"
        component={CategoryListScreen}
      />
      <ItemManagementStack.Screen
        name="CategoryForm"
        component={CategoryFormScreen}
      />
    </ItemManagementStack.Navigator>
  );
}
