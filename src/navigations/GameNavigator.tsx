import {
  createNativeStackNavigator,
  NativeStackHeaderProps,
} from '@react-navigation/native-stack';
import TabBarHeader from './components/TabBarHeader';
import { GameStackParamList } from './types';
import MarketScreen from '../screens/MarketScreen';

const Stack = createNativeStackNavigator<GameStackParamList>();

const renderHeader = (props: NativeStackHeaderProps) => (
  <TabBarHeader {...(props as any)} />
);

const GameNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="Market"
      screenOptions={{
        headerShown: true,
        header: renderHeader,
      }}
    >
      <Stack.Screen name="Market" component={MarketScreen} />
    </Stack.Navigator>
  );
};

export default GameNavigator;
