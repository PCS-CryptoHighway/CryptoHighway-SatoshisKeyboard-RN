import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import AuthNavigator from './AuthNavigator';
import { useAuth } from '../hook/useAuth';
import { ActivityIndicator, View } from 'react-native';
import SilkroadNavigator from './SilkroadNavigator';
import MainNavigator from './MainNavigator';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { loading, isLoggedIn } = useAuth();
  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  return (
    <RootStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      {isLoggedIn ? (
        <RootStack.Screen name="Main" component={MainNavigator} />
      ) : (
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
}
