import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GameStackParamList } from './types';
import MarketScreen from '../screens/MarketScreen';

const Stack = createNativeStackNavigator<GameStackParamList>();

const GameNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Market" component={MarketScreen} />
    </Stack.Navigator>
  );
};

export default GameNavigator;
