import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminDashboardScreen from '../screens/Admin/Dashboard/AdminDashboardScreen';
import CreateSignalScreen from '../screens/Admin/Signals/CreateSignalScreen';
import GameListScreen from '../screens/Admin/Games/GameListScreen';
import GameFormScreen from '../screens/Admin/Games/GameFormScreen';
import ItemListScreen from '../screens/Admin/Items/ItemListScreen';
import ItemFormScreen from '../screens/Admin/Items/ItemFormScreen';
import UserListScreen from '../screens/Admin/Users/UserListScreen';
import UserDetailScreen from '../screens/Admin/Users/UserDetailScreen';
import NotificationTemplateListScreen from '../screens/Admin/Notifications/NotificationTemplateListScreen';
import NotificationTemplateFormScreen from '../screens/Admin/Notifications/NotificationTemplateFormScreen';

export type AdminStackParamList = {
  AdminDashboard: undefined;
  CreateSignal: undefined;
  GameList: undefined;
  GameForm: undefined;
  ItemList: undefined;
  ItemForm: undefined;
  UserList: undefined;
  UserDetail: { userId: string };
  NotificationTemplateList: undefined;
  NotificationTemplateForm: undefined;
};

const AdminStack = createNativeStackNavigator<AdminStackParamList>();

export default function AdminNavigator() {
  return (
    <AdminStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      <AdminStack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
      />
      <AdminStack.Screen name="CreateSignal" component={CreateSignalScreen} />
      <AdminStack.Screen name="GameList" component={GameListScreen} />
      <AdminStack.Screen name="GameForm" component={GameFormScreen} />
      <AdminStack.Screen name="ItemList" component={ItemListScreen} />
      <AdminStack.Screen name="ItemForm" component={ItemFormScreen} />
      <AdminStack.Screen name="UserList" component={UserListScreen} />
      <AdminStack.Screen name="UserDetail" component={UserDetailScreen} />
      <AdminStack.Screen
        name="NotificationTemplateList"
        component={NotificationTemplateListScreen}
      />
      <AdminStack.Screen
        name="NotificationTemplateForm"
        component={NotificationTemplateFormScreen}
      />
    </AdminStack.Navigator>
  );
}
