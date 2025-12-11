import { useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import {
  FirebaseMessagingTypes,
  AuthorizationStatus,
  requestPermission,
  getToken,
  getMessaging,
  onTokenRefresh,
  hasPermission,
} from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RNLocalize from 'react-native-localize';

import {
  registerDevice,
  updateNotificationPreferences,
} from '../services/notification/notification.service';
import { ALL_TOPICS } from '../services/notification/notification.types';
import { createUILogger } from '../utils/logger';

const STORAGE_KEY_TOKEN = '@fcm_token_synced';
const STORAGE_KEY_PERMISSION = '@push_permission_status';

export const usePushNotification = (userId?: string) => {
  const getDeviceLocales = () => {
    const rawTimezone = RNLocalize.getTimeZone();

    createUILogger('usePushNotification').info(
      `[DEBUG_TIMEZONE] Raw value from device: '${rawTimezone}'`,
    );

    let timezone = rawTimezone;

    if (!timezone || !timezone.includes('/')) {
      createUILogger('usePushNotification').warn(
        `[DEBUG_TIMEZONE] Invalid format detected ('${timezone}'). Forcing fallback to 'Europe/Istanbul'`,
      );
      timezone = 'Europe/Istanbul';
    }

    const locales = RNLocalize.getLocales();
    const locale = locales[0]?.languageTag || 'en-US';

    return { timezone, locale };
  };

  const syncStateWithBackend = useCallback(
    async (
      token: string | null,
      permissionStatus: FirebaseMessagingTypes.AuthorizationStatus,
    ) => {
      if (!userId) return;

      try {
        const storedToken = await AsyncStorage.getItem(STORAGE_KEY_TOKEN);
        const storedPermission = await AsyncStorage.getItem(
          STORAGE_KEY_PERMISSION,
        );

        const currentPermissionStr = String(permissionStatus);
        const isGranted =
          permissionStatus === AuthorizationStatus.AUTHORIZED ||
          permissionStatus === AuthorizationStatus.PROVISIONAL;

        if (
          token === storedToken &&
          currentPermissionStr === storedPermission
        ) {
          return;
        }

        const { locale, timezone } = getDeviceLocales();

        createUILogger('usePushNotification').info(
          `[DEBUG_PAYLOAD] Sending to Backend -> Timezone: '${timezone}', Locale: '${locale}'`,
        );

        if (isGranted && token) {
          await registerDevice({
            token,
            platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID',
            locale,
            timezone,
            appVersion: '1.0.0',
          });
        }

        await updateNotificationPreferences({
          pushEnabled: isGranted,
          locale,
          timezone,
          allowedTopics: ALL_TOPICS,
        });

        if (token) {
          await AsyncStorage.setItem(STORAGE_KEY_TOKEN, token);
        }
        await AsyncStorage.setItem(
          STORAGE_KEY_PERMISSION,
          currentPermissionStr,
        );

        createUILogger('usePushNotification').info(
          '[usePushNotification] Sync completed successfully.',
        );
      } catch (error) {
        createUILogger('usePushNotification').error(
          '[usePushNotification] Sync failed',
          { error },
        );
      }
    },
    [userId],
  );

  const initNotificationSetup = useCallback(async () => {
    if (!userId) return;

    try {
      const authStatus = await requestPermission(getMessaging());

      let token: string | null = null;

      if (
        authStatus === AuthorizationStatus.AUTHORIZED ||
        authStatus === AuthorizationStatus.PROVISIONAL
      ) {
        try {
          token = await getToken(getMessaging());
        } catch (error) {
          createUILogger('usePushNotification').warn(
            '[usePushNotification] Failed to get FCM token',
            {
              error,
            },
          );
        }
      }

      await syncStateWithBackend(token, authStatus);
    } catch (error) {
      createUILogger('usePushNotification').error(
        '[usePushNotification] Initialization failed',
        { error },
      );
    }
  }, [userId, syncStateWithBackend]);

  useEffect(() => {
    initNotificationSetup();

    const unsubscribeTokenRefresh = onTokenRefresh(
      getMessaging(),
      async newToken => {
        if (!userId) return;
        const authStatus = await hasPermission(getMessaging());
        await syncStateWithBackend(newToken, authStatus);
      },
    );

    return () => {
      unsubscribeTokenRefresh();
    };
  }, [initNotificationSetup, userId, syncStateWithBackend]);
};
