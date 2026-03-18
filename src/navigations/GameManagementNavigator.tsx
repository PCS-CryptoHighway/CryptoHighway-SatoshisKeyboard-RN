import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GameManagementStackParamList } from './types';
import GameManagementHomeScreen from '../screens/Admin/Games/GameManagementHomeScreen';
import GameListScreen from '../screens/Admin/Games/GameListScreen';
import GameFormScreen from '../screens/Admin/Games/GameFormScreen';

const GameManagementStack =
  createNativeStackNavigator<GameManagementStackParamList>();

export default function GameManagementNavigator() {
  return (
    <GameManagementStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      <GameManagementStack.Screen
        name="GameManagementHome"
        component={GameManagementHomeScreen}
      />
      <GameManagementStack.Screen name="GameList" component={GameListScreen} />
      <GameManagementStack.Screen name="GameForm" component={GameFormScreen} />
    </GameManagementStack.Navigator>
  );
}
