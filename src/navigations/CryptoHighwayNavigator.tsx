import { CryptoHighwayTabParamList } from './types';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import GameScreen from '../screens/PVPArenaScreen';
import TerminalScreen from '../screens/TerminalScreen';
import MarketScreen from '../screens/MarketScreen';
import { useTheme } from '../providers/ThemeProvider/ThemeProvider';
import { verticalScale } from '../utils/metrics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabBarIcon from './components/TabBarIcon';
import TabBarLabel from './components/TabBarLabel';
import TabBarHeader from './components/TabBarHeader';
import CenterTabButton from './components/CenterTabButton';
import { Platform } from 'react-native';

const Tab = createBottomTabNavigator<CryptoHighwayTabParamList>();

const CryptoHighwayNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  console.debug('CryptoHighwayNavigator Render');
  return (
    <Tab.Navigator
      initialRouteName="CryptoHighway"
      screenOptions={{
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          height: verticalScale(70) + verticalScale(15),
          borderTopWidth: 0,
          paddingBottom: Platform.select({
            android: verticalScale(15),
            ios: insets.bottom,
          }),
        },
        header: props => <TabBarHeader {...props} />,
        tabBarLabel: props => <TabBarLabel {...props} />,
        tabBarActiveTintColor: theme.colors.secondary,
        tabBarInactiveTintColor: theme.colors.onBackground,
        tabBarItemStyle: {
          alignItems: 'center',
          flexDirection: 'row',
        },
      }}
    >
      <Tab.Screen
        name="Signal"
        component={GameScreen}
        options={{ tabBarIcon: p => <TabBarIcon icon="signal" {...p} /> }}
      />
      <Tab.Screen
        name="CryptoHighway"
        component={TerminalScreen}
        options={{
          tabBarIcon: p => <TabBarIcon icon="cryptohighway" {...p} />,
          tabBarLabel: () => null,
          tabBarButton: btnProps => (
            <CenterTabButton {...btnProps} routeName="CryptoHighway" />
          ),
        }}
      />
      <Tab.Screen
        name="CryptoMarket"
        component={MarketScreen}
        options={{ tabBarIcon: p => <TabBarIcon icon="market" {...p} /> }}
      />
    </Tab.Navigator>
  );
};

export default CryptoHighwayNavigator;
