import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NotificationManagementStackParamList } from './types';
import NotificationManagementHomeScreen from '../screens/Admin/Notifications/NotificationManagementHomeScreen';
import CampaignListScreen from '../screens/Admin/Notifications/CampaignListScreen';
import CampaignFormScreen from '../screens/Admin/Notifications/CampaignFormScreen';
import CampaignDetailScreen from '../screens/Admin/Notifications/CampaignDetailScreen';
import NotificationTemplateListScreen from '../screens/Admin/Notifications/NotificationTemplateListScreen';
import NotificationTemplateFormScreen from '../screens/Admin/Notifications/NotificationTemplateFormScreen';
import TemplateVariantFormScreen from '../screens/Admin/Notifications/TemplateVariantFormScreen';
import DeliveryLogScreen from '../screens/Admin/Notifications/DeliveryLogScreen';

const Stack = createNativeStackNavigator<NotificationManagementStackParamList>();

export default function NotificationManagementNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      <Stack.Screen
        name="NotificationManagementHome"
        component={NotificationManagementHomeScreen}
      />
      <Stack.Screen name="CampaignsList" component={CampaignListScreen} />
      <Stack.Screen name="CampaignForm" component={CampaignFormScreen} />
      <Stack.Screen name="CampaignDetail" component={CampaignDetailScreen} />
      <Stack.Screen name="TemplatesList" component={NotificationTemplateListScreen} />
      <Stack.Screen name="TemplateForm" component={NotificationTemplateFormScreen} />
      <Stack.Screen name="TemplateVariantForm" component={TemplateVariantFormScreen} />
      <Stack.Screen name="DeliveryLog" component={DeliveryLogScreen} />
    </Stack.Navigator>
  );
}
