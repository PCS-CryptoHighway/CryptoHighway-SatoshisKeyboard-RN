/**
 * Android push cihaz kaydı — iOS deseni (orkestra KARARI 2026-10-02; DERSLER
 * KARAR 29(d) "iki tarafta farklı şema kırılır, tek kural" + KARAR 10).
 *
 * iOS `NotificationsDevicesViewModel.requestPermissionAndRegister` +
 * `registerCurrentDevice` ile aynı dört kural:
 *   1. Cihaz YALNIZ izin ZATEN verilmişse `/notifications/devices/register`
 *      ile kaydedilir. İzin OKUNUR (`izinDurumu()`), asla istenmez.
 *   2. Bildirim TERCİHİ (`/notifications/preferences`) burada HİÇ yazılmaz:
 *      ana anahtar ve konular oyuncunundur, yalnız Ayarlar ekranından yazılır
 *      (A-15); MARKETING yalnız açık rızayla. 1.3 kancası her senkronda
 *      `pushEnabled = OS izni` + `ALL_TOPICS` yazıyordu (seçim ezilir,
 *      MARKETING kendiliğinden açılır, SIGNAL düşer).
 *   3. Açılışta sistem izin diyaloğu AÇILMAZ. İstek yalnız primer'dan, oyuncu
 *      eylemiyle (`bildirimIzni.izinIste`); izin gelince primer
 *      `pushCihaziniKaydet()`i çağırır (iOS `askForPermission` → granted →
 *      `registerCurrentDevice`).
 *   4. Değerler gerçek: saat dilimi `saatDilimi()` (A-15 ile tek kural;
 *      yoksa alan gönderilmez) · sürüm `DeviceInfo.getVersion()` (yoksa
 *      gönderilmez) · dil = UYGULAMA dili (iOS Y-08 `AppLocale.pushLocale`),
 *      `ayarYereli()` → `tr-TR` | `en-US`, ikisi de Server `localeSchema`da.
 *
 * Kayıt oturum başına bir kez (kanca `RootNavigator`da, oturum açıkken
 * takılı) + FCM token yenilenince. Her açılışta yeniden kaydetmek bilinçli:
 * Server upsert'i `lastSeenAt`i tazeler ve başka cihazdan girişte devre dışı
 * kalan token'ı yeniden etkinleştirir (iOS her kök görünüşünde kaydeder).
 */
import { useEffect } from 'react';
import {
  getToken,
  getMessaging,
  onMessage,
  onTokenRefresh,
} from '@react-native-firebase/messaging';
import { useQueryClient } from '@tanstack/react-query';
import DeviceInfo from 'react-native-device-info';

import { registerDevice } from '../services/notification/notification.service';
import type { DeviceRegisterPayload } from '../services/notification/notification.types';
import { izinDurumu } from '../sk/ekranlar/ayarlar/bildirimIzni';
import { ayarYereli, saatDilimi } from '../sk/ekranlar/ayarlar/dil';
import { createUILogger } from '../utils/logger';
import i18n from '../localization/i18n';
import { useNotificationStore } from '../store/notificationStore';

const kaydedici = () => createUILogger('usePushNotification');

/** Kayıt gövdesi — yalnız gerçek değerler; okunamayan alan gönderilmez. */
export const cihazKaydiGovdesi = (token: string): DeviceRegisterPayload => {
  const timezone = saatDilimi();
  const appVersion = DeviceInfo.getVersion();
  return {
    token,
    platform: 'ANDROID',
    locale: ayarYereli(),
    ...(timezone ? { timezone } : {}),
    ...(appVersion ? { appVersion } : {}),
  };
};

/**
 * İzin ZATEN verilmişse cihazı kaydeder; değilse hiçbir istek atmaz.
 * `token` verilmezse FCM'den okunur. Dönüş: kayıt isteği atıldı mı.
 */
export const pushCihaziniKaydet = async (token?: string): Promise<boolean> => {
  try {
    if ((await izinDurumu()) !== 'izinli') return false;
    const fcm = token ?? (await getToken(getMessaging()));
    if (!fcm) return false;
    await registerDevice(cihazKaydiGovdesi(fcm));
    kaydedici().info('[REGISTER] Android device registered');
    return true;
  } catch (error) {
    kaydedici().warn('Device register failed', { error });
    return false;
  }
};

export const usePushNotification = (userId?: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (userId) pushCihaziniKaydet();

    const unsubscribeTokenRefresh = onTokenRefresh(
      getMessaging(),
      async newToken => {
        if (!userId) return;
        await pushCihaziniKaydet(newToken);
      },
    );

    const unsubscribeOnMessage = onMessage(
      getMessaging(),
      async remoteMessage => {
        createUILogger('usePushNotification').info(
          'Foreground Message Received:',
          remoteMessage,
        );

        const title =
          remoteMessage.notification?.title ||
          remoteMessage.data?.title ||
          i18n.t('notificationsScreen.push.fallbackTitle');
        const body =
          remoteMessage.notification?.body ||
          remoteMessage.data?.body ||
          i18n.t('notificationsScreen.push.fallbackBody');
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
  }, [userId, queryClient]);
};
