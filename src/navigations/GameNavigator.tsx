import {
  createNativeStackNavigator,
  NativeStackHeaderProps,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import TabBarHeader from './components/TabBarHeader';
import { GameStackParamList, SilkroadTabParamList } from './types';
import MarketScreen from '../screens/MarketScreen';
import LFAScreen from '../screens/LFAScreen';
import { useGameStore, SelectedGame } from '../store/gameStore';
import { useCallback, useEffect } from 'react';
import {
  useFocusEffect,
  useNavigation,
  useNavigationState,
} from '@react-navigation/native';
import { BackHandler } from 'react-native';
import TestScreen from '../screens/TestScreen';

const Stack = createNativeStackNavigator<GameStackParamList>();

const renderHeader = (props: NativeStackHeaderProps) => (
  <TabBarHeader {...(props as any)} />
);

const GameNavigator = () => {
  const setSelectedGame = useGameStore(state => state.setSelectedGame);
  const navigation =
    useNavigation<NativeStackNavigationProp<SilkroadTabParamList>>();
  const currentRouteName = useNavigationState(state => {
    if (!state || !state.routes || state.routes.length === 0) return null;
    return state.routes[state.index]?.name as SelectedGame | null;
  });

  useEffect(() => {
    if (
      currentRouteName &&
      (currentRouteName === 'Market' || currentRouteName === 'LFA')
    ) {
      setSelectedGame(currentRouteName);
    }
  }, [currentRouteName, setSelectedGame]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        navigation.navigate('Silkroad');
        return true;
      };
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );
      return () => subscription.remove();
    }, [navigation]),
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        header: renderHeader,
      }}
    >
      <Stack.Screen name="Market" component={MarketScreen} />
      <Stack.Screen name="LFA" component={LFAScreen} />
      <Stack.Screen name="Test" component={TestScreen} />
    </Stack.Navigator>
  );
};

export default GameNavigator;
