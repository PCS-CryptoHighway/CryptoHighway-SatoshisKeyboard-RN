import {
  createNativeStackNavigator,
  NativeStackHeaderProps,
} from '@react-navigation/native-stack';
import { ProfileStackParamList } from './types';
import ProfileScreen from '../screens/Profiles/ProfileScreen';
import AccountInfoScreen from '../screens/Profiles/AccountInfoScreen';
import TabBarHeader from './components/TabBarHeader';
import WalletScreen from '../screens/Profiles/WalletScreen';
import SettingsScreen from '../screens/Profiles/SettingsScreen';
import SalesHistoryScreen from '../screens/Profiles/SalesHistoryScreen';
import InventoryScreen from '../screens/Profiles/InventoryScreen';
import FriendsScreen from '../screens/Profiles/FriendsScreen';
import NotificationsScreen from '../screens/Profiles/NotificationsScreen';
import RefinementScreen from '../screens/RefinementScreen';
import ProfileHeader from './components/ProfileHeader';
import ArrowHeader from './components/ArrowHeader';
import SimpleHeader from './components/SimpleHeader';
import { useTranslation } from 'react-i18next';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

const renderHeader = (props: NativeStackHeaderProps) => (
  <TabBarHeader {...(props as any)} />
);

const renderProfileHeader = (props: NativeStackHeaderProps) => (
  <ProfileHeader {...(props as any)} />
);

const renderArrowHeader = (props: NativeStackHeaderProps) => (
  <ArrowHeader {...(props as any)} />
);

const renderSimpleHeader = (props: NativeStackHeaderProps) => (
  <SimpleHeader {...(props as any)} />
);

const ProfileNavigator = () => {
  const { t } = useTranslation(undefined, { keyPrefix: 'routeTitle' });
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        header: renderProfileHeader,
        animation: 'fade_from_bottom',
        animationDuration: 200,
      }}
      initialRouteName="ProfileScreen"
    >
      <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
      <Stack.Screen
        name="AccountInfo"
        component={AccountInfoScreen}
        options={{
          header: renderArrowHeader,
          headerTitle: t('accountInfo', 'Account Info'),
        }}
      />
      <Stack.Screen
        name="Wallet"
        component={WalletScreen}
        options={{ header: renderHeader, headerTitle: t('wallet', 'Wallet') }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          header: renderSimpleHeader,
          headerTitle: t('settings', 'Settings'),
        }}
      />
      <Stack.Screen
        name="SalesHistory"
        component={SalesHistoryScreen}
        options={{
          header: renderHeader,
          headerTitle: t('salesHistory', 'Sales History'),
        }}
      />
      <Stack.Screen
        name="Inventory"
        component={InventoryScreen}
        options={{
          header: renderHeader,
          headerTitle: t('inventory', 'Inventory'),
        }}
      />
      <Stack.Screen
        name="Friends"
        component={FriendsScreen}
        options={{ header: renderHeader, headerTitle: t('friends', 'Friends') }}
      />
      <Stack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          header: renderHeader,
          headerTitle: t('notifications', 'Notifications'),
        }}
      />
      <Stack.Screen
        name="Refinement"
        component={RefinementScreen}
        options={{
          headerShown: false, // Refinement has its own BackHeader
        }}
      />
    </Stack.Navigator>
  );
};

export default ProfileNavigator;
