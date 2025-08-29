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
import { useBottomBarStore } from '../store/bottomTabStore';
import { Fragment } from 'react';
import { PlatformPressable } from '@react-navigation/elements';
import { useNavigationState } from '@react-navigation/native';

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const mode = useBottomBarStore(state => state.mode);
  const toggleMode = useBottomBarStore(state => state.toggleMode);

  console.info('Şu anki bottom tab -> ', mode);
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
      {mode === 'silkroad' ? (
        <Tab.Group key="silkroad">
          <Tab.Screen
            name="Game"
            component={GameScreen}
            options={{ tabBarIcon: p => <TabBarIcon icon="game" {...p} /> }}
          />
          <Tab.Screen
            name="Silkroad"
            component={SilkroadScreen}
            options={{
              tabBarIcon: p => <TabBarIcon icon="silkroad" {...p} />,
              tabBarLabel: () => null,
              tabBarButton: btnProps => (
                <CenterTabButton
                  {...btnProps}
                  routeName="Silkroad"
                  onToggle={toggleMode}
                />
              ),
            }}
          />
          <Tab.Screen
            name="Market"
            component={MarketScreen}
            options={{ tabBarIcon: p => <TabBarIcon icon="market" {...p} /> }}
          />
        </Tab.Group>
      ) : (
        <Tab.Group key="cryptohighway">
          <Tab.Screen
            name="Signal"
            component={GameScreen}
            options={{ tabBarIcon: p => <TabBarIcon icon="game" {...p} /> }}
          />
          <Tab.Screen
            name="CryptoHighway"
            component={SilkroadScreen}
            options={{
              tabBarIcon: p => <TabBarIcon icon="silkroad" {...p} />,
              tabBarLabel: () => null,
              tabBarButton: btnProps => (
                <CenterTabButton
                  {...btnProps}
                  routeName="CryptoHighway"
                  onToggle={toggleMode}
                />
              ),
            }}
          />
          <Tab.Screen
            name="CryptoMarket"
            component={MarketScreen}
            options={{ tabBarIcon: p => <TabBarIcon icon="market" {...p} /> }}
          />
        </Tab.Group>
      )}
    </Tab.Navigator>
  );
};

export default MainTabNavigator;

type CenterTabButtonProps = React.ComponentProps<typeof PlatformPressable> & {
  routeName: string;
  onToggle: () => void;
};

const CenterTabButton: React.FC<CenterTabButtonProps> = ({
  routeName,
  onToggle,
  onPress,
  ...rest
}) => {
  // Seçili (focused) mi? -> state'teki aktif route adıyla karşılaştır
  const isSelected = useNavigationState(
    s => s.routes[s.index]?.name === routeName,
  );

  return (
    <PlatformPressable
      {...rest}
      onPress={(e: any) => {
        if (isSelected) {
          // (web için) anchor-navigasyonu kes
          e?.preventDefault?.();
          onToggle();
        } else {
          // normal gezinme
          onPress?.(e);
        }
      }}
    />
  );
};
