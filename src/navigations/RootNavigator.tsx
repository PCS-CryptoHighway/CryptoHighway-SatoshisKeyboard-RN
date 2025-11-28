import { useEffect, useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { useAuthStore } from '../store/authStore';
import { createUILogger } from '../utils/logger';

const RootStack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const logger = useMemo(() => createUILogger('Nav:Root'), []);

  useEffect(() => {
    logger.info('Auth state -> navigator updated', { isAuthenticated });
  }, [isAuthenticated, logger]);

  return (
    <RootStack.Navigator
      screenOptions={{
        headerShown: false,
        statusBarStyle: 'light',
        statusBarBackgroundColor: '#121212',
      }}
    >
      {isAuthenticated ? (
        <RootStack.Screen name="Main" component={MainNavigator} />
      ) : (
        <RootStack.Screen name="Auth" component={AuthNavigator} />
      )}
    </RootStack.Navigator>
  );
}
