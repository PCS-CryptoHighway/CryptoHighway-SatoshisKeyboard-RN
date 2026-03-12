import React, { useEffect, useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { createUILogger } from '../utils/logger';
import LockScreen from '../screens/LockScreen';
import DeviceInfo from 'react-native-device-info';
import { useTranslation } from 'react-i18next';
import AdminNavigator from './AdminNavigator';
import FloatingAdminSwitch from '../components/Admin/FloatingAdminSwitch';
import { COLORS } from '../theme/colors';
import TermsOfUseScreen from '../screens/Legal/TermsOfUseScreen';
import PrivacyPolicyScreen from '../screens/Legal/PrivacyPolicyScreen';

const RootStack = createNativeStackNavigator<RootStackParamList>();

const UpdateRequiredScreen = () => {
  const { t } = useTranslation();
  const appInfo = useAppStore(state => state.appInfo);
  const currentVersion = DeviceInfo.getVersion();
  const subtitle = t('lockScreen.updateSubtitle', {
    currentVersion,
    minVersion: appInfo?.minVersion || 'N/A',
  });

  return (
    <LockScreen
      route={
        {
          params: {
            title: t('lockScreen.updateRequired', 'Update Required'),
            subtitle,
          },
        } as any
      }
      showUpdateButton={true}
    />
  );
};

export default function RootNavigator() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isAdminMode = useAppStore(state => state.isAdminMode);
  const requiresUpdate = useAppStore(state => state.requiresUpdate);
  const appInfo = useAppStore(state => state.appInfo);
  const logger = useMemo(() => createUILogger('Nav:Root'), []);

  useEffect(() => {
    logger.info('Auth state -> navigator updated', {
      isAuthenticated,
      requiresUpdate,
    });
  }, [isAuthenticated, requiresUpdate, logger]);

  // Eğer update gerekiyorsa, her durumda UpdateRequired göster
  if (requiresUpdate) {
    return (
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          statusBarStyle: 'light',
          statusBarBackgroundColor: COLORS.black2,
          contentStyle: { backgroundColor: COLORS.black2 },
        }}
      >
        <RootStack.Screen
          name="UpdateRequired"
          component={UpdateRequiredScreen}
        />
      </RootStack.Navigator>
    );
  }

  return (
    <React.Fragment>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
          statusBarStyle: 'light',
          statusBarBackgroundColor: COLORS.black2,
          contentStyle: { backgroundColor: COLORS.black2 },
        }}
      >
        <RootStack.Group>
          {isAuthenticated ? (
            isAdminMode ? (
              <RootStack.Screen name="Admin" component={AdminNavigator} />
            ) : (
              <RootStack.Screen name="Main" component={MainNavigator} />
            )
          ) : (
            <RootStack.Screen name="Auth" component={AuthNavigator} />
          )}
        </RootStack.Group>
        
        <RootStack.Group screenOptions={{ presentation: 'fullScreenModal' }}>
          <RootStack.Screen name="TermsOfUse" component={TermsOfUseScreen} />
          <RootStack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        </RootStack.Group>
      </RootStack.Navigator>
      {isAuthenticated && <FloatingAdminSwitch />}
    </React.Fragment>
  );
}
