import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GameStackParamList } from './types';
import MineRift from '../screens/MineRiftScreen';
import PVPArena from '../screens/PVPArenaScreen';
import MergeFall from '../screens/MergeFallScreen';

const Stack = createNativeStackNavigator<GameStackParamList>();

export default function GameNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, animation: 'slide_from_bottom' }}
    >
      <Stack.Screen name="MineRift" component={MineRift} />
      <Stack.Screen name="MergeFall" component={MergeFall} />
      <Stack.Screen name="PVPArena" component={PVPArena} />
    </Stack.Navigator>
  );
}
