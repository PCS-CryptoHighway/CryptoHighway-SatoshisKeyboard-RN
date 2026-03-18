import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminDashboardScreen from '../screens/Admin/Dashboard/AdminDashboardScreen';
import UserListScreen from '../screens/Admin/Users/UserListScreen';
import UserDetailScreen from '../screens/Admin/Users/UserDetailScreen';
import SignalManagementNavigator from './SignalManagementNavigator';
import CaravanManagementNavigator from './CaravanManagementNavigator';
import GameManagementNavigator from './GameManagementNavigator';
import ItemManagementNavigator from './ItemManagementNavigator';
import SubscriptionManagementNavigator from './SubscriptionManagementNavigator';
import LeaderboardRewardsNavigator from './LeaderboardRewardsNavigator';
import NotificationManagementNavigator from './NotificationManagementNavigator';
import AppVersionManagementScreen from '../screens/Admin/AppVersion/AppVersionManagementScreen';

import { AdminStackParamList } from './types';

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
      <AdminStack.Screen
        name="SignalManagement"
        component={SignalManagementNavigator}
      />
      <AdminStack.Screen
        name="CaravanManagement"
        component={CaravanManagementNavigator}
      />
      <AdminStack.Screen
        name="GameManagement"
        component={GameManagementNavigator}
      />
      <AdminStack.Screen
        name="ItemManagement"
        component={ItemManagementNavigator}
      />
      <AdminStack.Screen
        name="SubscriptionManagement"
        component={SubscriptionManagementNavigator}
      />
      <AdminStack.Screen
        name="LeaderboardRewards"
        component={LeaderboardRewardsNavigator}
      />
      <AdminStack.Screen
        name="NotificationManagement"
        component={NotificationManagementNavigator}
      />
      <AdminStack.Screen
        name="AppVersionManagement"
        component={AppVersionManagementScreen}
      />
      <AdminStack.Screen name="UserList" component={UserListScreen} />
      <AdminStack.Screen name="UserDetail" component={UserDetailScreen} />
    </AdminStack.Navigator>
  );
}
