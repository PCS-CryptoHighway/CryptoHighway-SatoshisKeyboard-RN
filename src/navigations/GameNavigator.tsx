import {
  createNativeStackNavigator,
  NativeStackHeaderProps,
} from '@react-navigation/native-stack';
import TabBarHeader from './components/TabBarHeader';
import { GameStackParamList } from './types';
import MarketScreen from '../screens/MarketScreen';
import LFAScreen from '../screens/LFAScreen';
import { useGameStore, SelectedGame } from '../store/gameStore';
import { useEffect } from 'react';
import { useNavigationState } from '@react-navigation/native';

const Stack = createNativeStackNavigator<GameStackParamList>();

const renderHeader = (props: NativeStackHeaderProps) => (
  <TabBarHeader {...(props as any)} />
);

const GameNavigator = () => {
  const setSelectedGame = useGameStore(state => state.setSelectedGame);

  // Get current route name from navigation state
  const currentRouteName = useNavigationState(state => {
    if (!state || !state.routes || state.routes.length === 0) return null;
    return state.routes[state.index]?.name as SelectedGame | null;
  });

  // Sync navigation state with gameStore (handles back button navigation)
  useEffect(() => {
    if (
      currentRouteName &&
      (currentRouteName === 'Market' || currentRouteName === 'LFA')
    ) {
      setSelectedGame(currentRouteName);
    }
  }, [currentRouteName, setSelectedGame]);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        header: renderHeader,
      }}
    >
      <Stack.Screen name="Market" component={MarketScreen} />
      <Stack.Screen name="LFA" component={LFAScreen} />
    </Stack.Navigator>
  );
};

export default GameNavigator;
