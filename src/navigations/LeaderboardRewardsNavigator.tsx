import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LeaderboardRewardsStackParamList } from './types';
import LeaderboardRewardsHomeScreen from '../screens/Admin/LeaderboardRewards/LeaderboardRewardsHomeScreen';
import RewardConfigsListScreen from '../screens/Admin/LeaderboardRewards/RewardConfigsListScreen';
import RewardConfigFormScreen from '../screens/Admin/LeaderboardRewards/RewardConfigFormScreen';
import DistributionsListScreen from '../screens/Admin/LeaderboardRewards/DistributionsListScreen';
import ManualDistributionScreen from '../screens/Admin/LeaderboardRewards/ManualDistributionScreen';

const LeaderboardRewardsStack =
  createNativeStackNavigator<LeaderboardRewardsStackParamList>();

export default function LeaderboardRewardsNavigator() {
  return (
    <LeaderboardRewardsStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      <LeaderboardRewardsStack.Screen
        name="LeaderboardRewardsHome"
        component={LeaderboardRewardsHomeScreen}
      />
      <LeaderboardRewardsStack.Screen
        name="RewardConfigsList"
        component={RewardConfigsListScreen}
      />
      <LeaderboardRewardsStack.Screen
        name="RewardConfigForm"
        component={RewardConfigFormScreen}
      />
      <LeaderboardRewardsStack.Screen
        name="DistributionsList"
        component={DistributionsListScreen}
      />
      <LeaderboardRewardsStack.Screen
        name="ManualDistribution"
        component={ManualDistributionScreen}
      />
    </LeaderboardRewardsStack.Navigator>
  );
}
