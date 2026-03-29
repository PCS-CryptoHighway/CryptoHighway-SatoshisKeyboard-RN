import { useEffect, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from './types';

import TerminalNavigator from './TerminalNavigator';
import MineRift from '../screens/MineRiftScreen';
import { createUILogger } from '../utils/logger';
import LockScreen from '../screens/LockScreen';
import LimitOrderScreen from '../screens/LimitOrderScreen';
import LastTransactionScreen from '../screens/LastTransactionScreen';
import SwapDetailScreen from '../screens/SwapDetailScreen';
import { COLORS } from '../theme/colors';
import PnlAnalysis from '../screens/PnlAnalysis';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import MergeFallScreen from '../screens/MergeFallScreen';
import UnityGameLayer from '../components/UnityGameLayer';
import TradePairDetailScreen from '../screens/TerminalProScreen/TradePairDetailScreen';
import CreateOrderScreen from '../screens/CreateOrderScreen';
import LFAMiniScreen from '../screens/LFAMiniScreen';
import LFALaserScreen from '../screens/LFALaserScreen';
import LfaEquipmentScreen from '../screens/LfaEquipmentScreen';

const MainStack = createNativeStackNavigator<MainStackParamList>();

export default function MainNavigator() {
  const logger = useMemo(() => createUILogger('Nav:Main'), []);

  useEffect(() => {
    logger.info('MainNavigator mounted', { initialRoute: 'TerminalTab' });
  }, [logger]);

  return (
    <View style={styles.root}>
      <MainStack.Navigator
        initialRouteName="TerminalTab"
        screenOptions={{
          headerShown: false,
          animationTypeForReplace: 'push',
          contentStyle: { backgroundColor: COLORS.black2 },
        }}
        screenListeners={({ route }) => ({
          focus: () =>
            logger.debug('Main stack screen focused', { screen: route.name }),
        })}
      >
        <MainStack.Screen
          name="TerminalTab"
          component={TerminalNavigator}
          options={{ animation: 'ios_from_left' }}
        />
        <MainStack.Screen
          name="LockScreen"
          component={LockScreen}
          options={{ animation: 'ios_from_right' }}
        />
        {/* TODO: LinkSolanaWalletScreen İleriki update'de kullanılacak */}
        {/* <MainStack.Screen
          name="LinkSolanaWallet"
          component={LinkSolanaWalletScreen}
          options={{ presentation: 'modal', headerShown: false }}
        /> */}
        <MainStack.Screen
          name="MineRift"
          component={MineRift}
          options={{ gestureEnabled: false }}
        />
        <MainStack.Screen
          name="LimitOrderScreen"
          component={LimitOrderScreen}
          options={{ animation: 'slide_from_right' }} // Using slide_from_right as standard equivalent
        />
        <MainStack.Screen
          name="LastTransactionScreen"
          component={LastTransactionScreen}
          options={{ animation: 'fade', animationDuration: 150 }}
        />
        <MainStack.Screen
          name="SwapDetailScreen"
          component={SwapDetailScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <MainStack.Screen
          name="PnlAnalysis"
          component={PnlAnalysis}
          options={{ animation: 'slide_from_right' }}
        />
        <MainStack.Screen
          name="Leaderboard"
          component={LeaderboardScreen}
          options={{ animation: 'fade', animationDuration: 150 }}
        />
        <MainStack.Screen
          name="MergeFall"
          component={MergeFallScreen}
          options={{ gestureEnabled: false }}
        />
        <MainStack.Screen
          name="TradePairDetailScreen"
          component={TradePairDetailScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <MainStack.Screen
          name="CreateOrderScreen"
          component={CreateOrderScreen}
          options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
        />
        <MainStack.Screen
          name="LFAMiniScreen"
          component={LFAMiniScreen}
          options={{ animation: 'fade', animationDuration: 150 }}
        />
        <MainStack.Screen
          name="LFALaserScreen"
          component={LFALaserScreen}
          options={{ animation: 'fade', animationDuration: 150 }}
        />
        <MainStack.Screen
          name="LfaEquipment"
          component={LfaEquipmentScreen}
          options={{ animation: 'slide_from_right' }}
        />
      </MainStack.Navigator>
      {/* Unity overlay — renders above all stack screens so MergeFall
          (and future Unity games) can display their native view correctly. */}
      <UnityGameLayer />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
