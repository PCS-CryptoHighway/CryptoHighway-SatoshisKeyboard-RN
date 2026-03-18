import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SubscriptionManagementStackParamList } from './types';
import SubscriptionManagementHomeScreen from '../screens/Admin/Subscriptions/SubscriptionManagementHomeScreen';
import SubscriptionPlansListScreen from '../screens/Admin/Subscriptions/SubscriptionPlansListScreen';
import SubscriptionPlanFormScreen from '../screens/Admin/Subscriptions/SubscriptionPlanFormScreen';
import UserSubscriptionsListScreen from '../screens/Admin/Subscriptions/UserSubscriptionsListScreen';
import UserSubscriptionFormScreen from '../screens/Admin/Subscriptions/UserSubscriptionFormScreen';

const SubscriptionManagementStack =
  createNativeStackNavigator<SubscriptionManagementStackParamList>();

export default function SubscriptionManagementNavigator() {
  return (
    <SubscriptionManagementStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      <SubscriptionManagementStack.Screen
        name="SubscriptionManagementHome"
        component={SubscriptionManagementHomeScreen}
      />
      <SubscriptionManagementStack.Screen
        name="SubscriptionPlansList"
        component={SubscriptionPlansListScreen}
      />
      <SubscriptionManagementStack.Screen
        name="SubscriptionPlanForm"
        component={SubscriptionPlanFormScreen}
      />
      <SubscriptionManagementStack.Screen
        name="UserSubscriptionsList"
        component={UserSubscriptionsListScreen}
      />
      <SubscriptionManagementStack.Screen
        name="UserSubscriptionForm"
        component={UserSubscriptionFormScreen}
      />
    </SubscriptionManagementStack.Navigator>
  );
}
