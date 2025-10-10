import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from './types';

import SilkroadNavigator from './SilkroadNavigator';
import CryptoHighwayNavigator from './CryptoHighwayNavigator';
import LinkSolanaWalletScreen from '../screens/LinkSolanaWalletScreen';

const MainStack = createNativeStackNavigator<MainStackParamList>();

export default function MainNavigator() {
  return (
    <MainStack.Navigator
      initialRouteName="SilkroadTab"
      screenOptions={{
        headerShown: false,
        animationTypeForReplace: 'push',
      }}
    >
      <MainStack.Screen
        name="SilkroadTab"
        component={SilkroadNavigator}
        options={{ animation: 'ios_from_left' }}
      />
      <MainStack.Screen
        name="CryptoHighwayTab"
        component={CryptoHighwayNavigator}
        options={{ animation: 'ios_from_right' }}
      />
      <MainStack.Screen
        name="LinkSolanaWallet"
        component={LinkSolanaWalletScreen}
        options={{ presentation: 'modal', headerShown: false }} // isteğe bağlı
      />
    </MainStack.Navigator>
  );
}
