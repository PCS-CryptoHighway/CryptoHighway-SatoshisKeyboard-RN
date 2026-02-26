import { useEffect, useCallback } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';
import {
  getToken,
  getMessaging,
  onTokenRefresh,
} from '@react-native-firebase/messaging';
import { useQueryClient } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as RNLocalize from 'react-native-localize';
import { useNavigation } from '@react-navigation/native';

import {
  registerDevice,
  updateNotificationPreferences,
} from '../services/notification/notification.service';
import { ALL_TOPICS } from '../services/notification/notification.types';
import { createUILogger } from '../utils/logger';
import { useNotificationStore } from '../store/notificationStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { TerminalTabParamList } from '../navigations/types';

const STORAGE_KEY_TOKEN = '@fcm_token_android_final_v1';
const STORAGE_KEY_PERMISSION = '@push_permission_status_final_v1';
const STORAGE_KEY_USER_ID = '@push_user_id_final_v1';

export const usePushNotification = (userId?: string) => {
  const navigation =
    useNavigation<NativeStackNavigationProp<TerminalTabParamList>>();
  const queryClient = useQueryClient();

  const getDeviceLocales = () => {
    const rawTimezone = RNLocalize.getTimeZone();
    let timezone = rawTimezone;

    if (!timezone || !timezone.includes('/')) {
      timezone = 'Europe/Istanbul';
    }

    const locales = RNLocalize.getLocales();
    const locale = locales[0]?.languageTag || 'en-US';

    return { timezone, locale };
  };

  const syncStateWithBackend = useCallback(
    async (token: string | null, permissionGranted: boolean) => {
      if (!userId) return;

      try {
        const storedToken = await AsyncStorage.getItem(STORAGE_KEY_TOKEN);
        const storedPermission = await AsyncStorage.getItem(
          STORAGE_KEY_PERMISSION,
        );
        const storedUserId = await AsyncStorage.getItem(STORAGE_KEY_USER_ID);

        const currentPermissionStr = permissionGranted ? 'GRANTED' : 'DENIED';

        const isStateSame =
          token === storedToken &&
          currentPermissionStr === storedPermission &&
          userId === storedUserId;

        if (isStateSame) return;

        const { locale, timezone } = getDeviceLocales();

        createUILogger('usePushNotification').info(
          `[SYNC] Android -> User: ${userId} | Permission: ${currentPermissionStr}`,
        );

        if (token) {
          await registerDevice({
            token,
            platform: 'ANDROID',
            locale,
            timezone,
            appVersion: '1.0.0',
          });
        }

        await updateNotificationPreferences({
          pushEnabled: permissionGranted,
          locale,
          timezone,
          allowedTopics: ALL_TOPICS,
        });

        if (token) await AsyncStorage.setItem(STORAGE_KEY_TOKEN, token);
        await AsyncStorage.setItem(
          STORAGE_KEY_PERMISSION,
          currentPermissionStr,
        );
        await AsyncStorage.setItem(STORAGE_KEY_USER_ID, userId);

        createUILogger('usePushNotification').info(
          'Sync completed successfully.',
        );
      } catch (error) {
        createUILogger('usePushNotification').error('Sync failed', { error });
      }
    },
    [userId],
  );

  const initNotificationSetup = useCallback(async () => {
    if (!userId) return;

    try {
      let isGranted = true;

      if (Number(Platform.Version) >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
      }

      let token: string | null = null;

      try {
        token = await getToken(getMessaging());
        createUILogger('usePushNotification').debug(
          'Token retrieved successfully',
        );
      } catch (error) {
        createUILogger('usePushNotification').warn('Failed to get FCM token', {
          error,
        });
      }

      await syncStateWithBackend(token, isGranted);
    } catch (error) {
      createUILogger('usePushNotification').error('Init failed', { error });
    }
  }, [userId, syncStateWithBackend]);

  useEffect(() => {
    initNotificationSetup();

    const unsubscribeTokenRefresh = onTokenRefresh(
      getMessaging(),
      async newToken => {
        if (!userId) return;

        let isGranted = true;
        if (Number(Platform.Version) >= 33) {
          const check = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
          isGranted = check;
        }

        await syncStateWithBackend(newToken, isGranted);
      },
    );

    const unsubscribeOnMessage = getMessaging().onMessage(
      async remoteMessage => {
        createUILogger('usePushNotification').info(
          'Foreground Message Received:',
          remoteMessage,
        );

        const title =
          remoteMessage.notification?.title ||
          remoteMessage.data?.title ||
          'Bildirim';
        const body =
          remoteMessage.notification?.body ||
          remoteMessage.data?.body ||
          'Yeni bir gelişme var.';
        const data = remoteMessage.data || {};
        const topic = data.topic as string | undefined;

        // Invalidate queries to update badges and lists immediately
        if (userId) {
          // Always invalidate notifications (unread count, lists)
          queryClient.invalidateQueries({ queryKey: ['notifications'] });

          if (topic) {
            switch (topic) {
              case 'TRADE':
                // Invalidate market hooks
                queryClient.invalidateQueries({ queryKey: ['market-feed'] }); // positions, orders, trades
                queryClient.invalidateQueries({
                  queryKey: ['orders', 'pending'],
                });
                queryClient.invalidateQueries({ queryKey: ['wallet', userId] });
                break;

              case 'MARKETPLACE':
                // Invalidate marketplace/terminal hooks
                queryClient.invalidateQueries({ queryKey: ['storeItems'] });
                queryClient.invalidateQueries({
                  queryKey: ['user-store-items', userId],
                });
                queryClient.invalidateQueries({
                  queryKey: ['sales-history', userId],
                });
                queryClient.invalidateQueries({ queryKey: ['wallet', userId] });
                break;

              case 'MARKETING':
              case 'SOCIAL':
              case 'SYSTEM':
              default:
                // Check if wallet update is needed for other types
                queryClient.invalidateQueries({ queryKey: ['wallet', userId] });
                break;
            }
          }
        }

        useNotificationStore.getState().showNotification({
          title: title as string,
          body: body as string,
          duration: 5000,
          onPress: () => {
            createUILogger('usePushNotification').info(
              'Dynamic Island Clicked',
              {
                data,
              },
            );

            if (data.path === 'sales') {
              console.log('Satış ekranına git');
            } else if (data.topic === 'MARKETPLACE') {
              console.log('Markete git');
            }
          },
        });
      },
    );

    return () => {
      unsubscribeTokenRefresh();
      unsubscribeOnMessage();
    };
  }, [initNotificationSetup, userId, syncStateWithBackend, navigation, queryClient]);
};
