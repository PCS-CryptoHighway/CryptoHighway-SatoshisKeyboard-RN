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

const Stack = createNativeStackNavigator<ProfileStackParamList>();

const renderHeader = (props: NativeStackHeaderProps) => (
  <TabBarHeader {...(props as any)} />
);

const ProfileNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        header: renderHeader,
      }}
      initialRouteName="Profile"
    >
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="AccountInfo" component={AccountInfoScreen} />
      <Stack.Screen name="Wallet" component={WalletScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="SalesHistory" component={SalesHistoryScreen} />
      <Stack.Screen name="Inventory" component={InventoryScreen} />
      <Stack.Screen name="Friends" component={FriendsScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
};

export default ProfileNavigator;
