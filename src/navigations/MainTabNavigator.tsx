import { MainTabParamList } from './types';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import GameScreen from '../screens/GameScreen';
import SilkroadScreen from '../screens/SilkroadScreen';
import MarketScreen from '../screens/MarketScreen';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { verticalScale } from '../utils/metrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabBarIcon from './components/TabBarIcon';
import TabBarLabel from './components/TabBarLabel';
import TabBarHeader from './components/TabBarHeader';

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          height: verticalScale(70),
          borderTopWidth: 0,
          paddingBottom: insets.bottom,
        },
        header: props => <TabBarHeader {...props} />,
        tabBarLabel: props => <TabBarLabel {...props} />,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onBackground,
        tabBarItemStyle: {
          alignItems: 'center',
          flexDirection: 'row',
        },
      }}
    >
      <Tab.Screen
        name="Game"
        component={GameScreen}
        options={{ tabBarIcon: props => <TabBarIcon icon="game" {...props} /> }}
      />
      <Tab.Screen
        name="Silkroad"
        component={SilkroadScreen}
        options={{
          tabBarIcon: props => <TabBarIcon icon="silkroad" {...props} />,
          tabBarLabel: () => null,
        }}
      />
      <Tab.Screen
        name="Market"
        component={MarketScreen}
        options={{
          tabBarIcon: props => <TabBarIcon icon="market" {...props} />,
        }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
