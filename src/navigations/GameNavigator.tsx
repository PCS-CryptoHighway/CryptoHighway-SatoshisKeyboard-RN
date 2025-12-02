import {
  createNativeStackNavigator,
  NativeStackHeaderProps,
} from '@react-navigation/native-stack';
import TabBarHeader from './components/TabBarHeader';
import { GameStackParamList } from './types';
import MarketScreen from '../screens/MarketScreen';
import PVPArenaScreen from '../screens/PVPArenaScreen';
import MineRiftScreen from '../screens/MineRiftScreen';
import MergeFallScreen from '../screens/MergeFallScreen';

const Stack = createNativeStackNavigator<GameStackParamList>();

const renderHeader = (props: NativeStackHeaderProps) => (
  <TabBarHeader {...(props as any)} />
);

const GameNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        header: renderHeader,
      }}
    >
      <Stack.Screen name="Market" component={MarketScreen} />
      <Stack.Screen name="MergeFall" component={MergeFallScreen} />
      <Stack.Screen name="PVPArena" component={PVPArenaScreen} />
      <Stack.Screen name="MineRift" component={MineRiftScreen} />
    </Stack.Navigator>
  );
};

export default GameNavigator;
