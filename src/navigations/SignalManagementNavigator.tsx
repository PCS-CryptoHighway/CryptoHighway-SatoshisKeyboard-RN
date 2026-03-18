import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SignalManagementHomeScreen from '../screens/Admin/Signals/SignalManagementHomeScreen';
import CreateSignalScreen from '../screens/Admin/Signals/CreateSignalScreen';
import UpdateSignalScreen from '../screens/Admin/Signals/UpdateSignalScreen';
import SignalHistoryScreen from '../screens/Admin/Signals/SignalHistoryScreen';
import { SignalManagementStackParamList } from './types';

const SignalManagementStack =
  createNativeStackNavigator<SignalManagementStackParamList>();

export default function SignalManagementNavigator() {
  return (
    <SignalManagementStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      <SignalManagementStack.Screen
        name="SignalManagementHome"
        component={SignalManagementHomeScreen}
      />
      <SignalManagementStack.Screen
        name="CreateSignal"
        component={CreateSignalScreen}
      />
      <SignalManagementStack.Screen
        name="UpdateSignal"
        component={UpdateSignalScreen}
      />
      <SignalManagementStack.Screen
        name="SignalHistory"
        component={SignalHistoryScreen}
      />
    </SignalManagementStack.Navigator>
  );
}
