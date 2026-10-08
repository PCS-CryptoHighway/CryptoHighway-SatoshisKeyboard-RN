/**
 * Blok 121 · Daily Return HATIRLATICI — iOS `DailyReturnReminderScheduler`
 * (ebcd7751) eşi. Yerel tek atış bildirim: FCM yok, sunucu cron'u yok; uygulama
 * kapalıyken de düşer (Android AlarmManager, açılışta yeniden kurma kütüphanede).
 *
 * iOS'tan birebir:
 *   · tetik = GERÇEK UTC reset (sunucu `nextClaimAt`); teslim insani pencereye
 *     kayar (yerel 10:00–21:00, tavan reset + 20 sa — Z-13);
 *   · tek slot: her kurulum öncekini siler (aynı kimlik);
 *   · gövde sunucu gerçeğinden: sonraki döngü günü + yarının altın ipucu;
 *   · izin yoksa SESSİZ; reddedildiyse ömürde bir köprü (`NotificationDeniedBridge`);
 *   · ayar anahtarı `dailyReturnRemindersEnabled`, varsayılan AÇIK (Android ≤ 12
 *     hariç — KARAR 86, aşağıda `varsayilanAyar`);
 *   · dokunuş `deeplink: daily_return` → sahne (`notif` kaynağı).
 *
 * Bilerek farklı:
 *   · iOS `worn` dalı (kuşanılan Order unvanı) yok — RN'de doktrin kuşanma yok
 *     (sahne de `wornSet == nil` dalını çizer, Blok 115).
 *   · Zamanlayıcı izin İSTEMEZ, yalnız OKUR (`izinDurumu`). Android 13+ izin
 *     isteği yalnız Ayarlar'da, oyuncu anahtarı açınca (KARAR 16: izin önceden
 *     ve dar; açılışta asla).
 *   · Kesin alarm yok (`SET_AND_ALLOW_WHILE_IDLE`; manifestte
 *     `SCHEDULE_EXACT_ALARM` kaldırıldı): söz saat-kritik değil, iOS da pencereye kaydırır.
 *
 * Kütüphane (`react-native-notify-kit`) YALNIZ bu dosyadan içe alınır (nöbet H2).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import notifee, { AlarmType, AndroidImportance, EventType, TriggerType, type Notification } from 'react-native-notify-kit';
import type { GunlukDonusEv } from '../../../services/gunlukDonus/gunlukDonus.service';
import { SheetAPI } from '../../../store/sheetStore';
import { izinDurumu } from '../ayarlar/bildirimIzni';
import { aT } from '../ayarlar/dil';
import { dT, dTf } from './dil';

/** iOS `identifier` — tek slot. */
export const HATIRLATICI_KIMLIK = 'dailyreturn.reset.reminder';
/** iOS `threadIdentifier` — Android kanalı. */
export const KANAL_KIMLIK = 'dailyreturn.reset';
/** iOS `@AppStorage("dailyReturnRemindersEnabled") … = true`. */
export const AYAR_ANAHTARI = 'dailyReturnRemindersEnabled';
export const AYAR_VARSAYILAN = true;
/** iOS `NotificationDeniedBridge.shownKey` — ömürde bir. */
export const RED_KOPRUSU_ANAHTARI = 'notif.denied.bridge.shown';
/** iOS Z-13 insani pencere: yerel 10:00–21:00. */
export const PENCERE_BAS = 10;
export const PENCERE_SON = 21;
/** iOS tavan: reset + 20 sa (söz bayatlamasın). */
export const TAVAN_MS = 20 * 3600 * 1000;
/** iOS `guard seconds > 60` — daha yakınsa dürüst söz kalmadı. */
export const ESIK_MS = 60 * 1000;
/** iOS `userInfo["deeplink"]`. */
export const DERIN_BAG = 'daily_return';

/**
 * KARAR 86 (Blok 123) — hatırlatıcı yalnız oyuncunun AÇIK onayından sonra gider.
 * API ≥ 33 ve iOS'ta bu onay sistem izni penceresidir (`bildirimIzni.ts` aynı eşik).
 * API < 33'te izin kurulumla gelir, oyuncu hiçbir şey onaylamamıştır → orada
 * anahtarların "hiç yazılmamış" varsayılanı KAPALI; oyuncu kendisi açınca başlar.
 * Kayıtlı değer (oyuncunun seçimi) her zaman korunur; okuma varsayılanı yazmaz.
 */
export const IZIN_PENCERESI_API = 33;
export const izinKurulumla = (): boolean => Platform.OS === 'android' && Number(Platform.Version) < IZIN_PENCERESI_API;
export const varsayilanAyar = (ios: boolean): boolean => (izinKurulumla() ? false : ios);

/** iOS `parseServerDate` — kesirli ya da kesirsiz ISO-8601; başka biçim = bildirim yok. */
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
export const sunucuTarihi = (iso: string): number | undefined => {
  if (!ISO.test(iso)) return undefined;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : undefined;
};

/**
 * iOS `humaneDelivery(after:)`: reset yerel pencere içindeyse aynen; değilse
 * resetten sonraki ilk yerel 10:00, ama en geç reset + 20 sa.
 */
export const insaniTeslim = (reset: number): number => {
  const saat = new Date(reset).getHours();
  if (saat >= PENCERE_BAS && saat < PENCERE_SON) return reset;
  const on = new Date(reset);
  on.setHours(PENCERE_BAS, 0, 0, 0);
  if (on.getTime() <= reset) on.setDate(on.getDate() + 1);
  return Math.min(on.getTime(), reset + TAVAN_MS);
};

export type HatirlaticiGirdisi = { nextClaimAt: string; streakCurrent: number; nextCycleDay: number; rewardHint?: string };

/** iOS `rewardHint(forCycleDay:)` — yalnız gerçek altın; 0 ya da iz yoksa ipucu yok. */
export const odulIpucu = (home: GunlukDonusEv | undefined, gun: number): string | undefined => {
  const e = home?.track?.find(t => t.day === gun);
  return e && e.gold > 0 ? dTf('daily.waiting', e.gold) : undefined;
};

/**
 * iOS `rescheduleReturnReminderFromCurrentState` koşulu: bugün alınmış, sıfırlama
 * anı ve seri biliniyor. Değilse yok (sonraki claim kurar).
 */
export const hatirlaticiGirdisi = (home: GunlukDonusEv | undefined): HatirlaticiGirdisi | undefined => {
  if (!home?.today?.claimed || !home.today.nextClaimAt || !home.streak) return undefined;
  const sonraki = (home.today.cycleDay % (home.track?.length ?? 28)) + 1;
  return { nextClaimAt: home.today.nextClaimAt, streakCurrent: home.streak.current, nextCycleDay: sonraki, rewardHint: odulIpucu(home, sonraki) };
};

/** Kayıt yoksa iOS varsayılanı (açık) — Android ≤ 12'de kapalı (KARAR 86). */
export const hatirlaticiAyariOku = async (): Promise<boolean> => {
  const v = await AsyncStorage.getItem(AYAR_ANAHTARI).catch(() => null);
  return v === null ? varsayilanAyar(AYAR_VARSAYILAN) : v === 'true';
};

export const hatirlaticiAyariYaz = (acik: boolean) => AsyncStorage.setItem(AYAR_ANAHTARI, String(acik)).catch(() => undefined);

/** iOS `.denied` köprüsü — sessiz no-op yasağı; ömürde bir (iOS `.showInAppToast` → RN `SheetAPI` notice). */
const redKoprusu = async () => {
  if ((await AsyncStorage.getItem(RED_KOPRUSU_ANAHTARI).catch(() => null)) === 'true') return;
  await AsyncStorage.setItem(RED_KOPRUSU_ANAHTARI, 'true').catch(() => undefined);
  SheetAPI.open('notice', { title: dT('notif.denied.title'), message: dT('notif.denied.body'), autoDismissMs: 4000 }, { allowBackdropClose: true });
};

/** iOS `schedule(...)`. Kurulduysa `true`; söz kalmadıysa / izin yoksa / hata → `false`. */
export const hatirlaticiPlanla = async (g: HatirlaticiGirdisi, simdi: number = Date.now()): Promise<boolean> => {
  const hedef = sunucuTarihi(g.nextClaimAt);
  if (hedef === undefined) return false;
  const teslim = insaniTeslim(hedef);
  if (teslim - simdi <= ESIK_MS) return false;
  const izin = await izinDurumu().catch(() => 'sorulmadi' as const);
  if (izin !== 'izinli') {
    if (izin === 'reddedildi') await redKoprusu();
    return false;
  }
  try {
    await notifee.cancelTriggerNotification(HATIRLATICI_KIMLIK);
    const kanal = await notifee.createChannel({
      id: KANAL_KIMLIK,
      name: aT('settings.notif.dailyReturn'),
      description: aT('settings.notif.dailyReturn.sub'),
      importance: AndroidImportance.DEFAULT,
      sound: 'default',
    });
    const ipucu = g.rewardHint ? ` ${g.rewardHint}.` : '';
    await notifee.createTriggerNotification(
      {
        id: HATIRLATICI_KIMLIK,
        title: dT('push.daily.title'),
        body: dTf('push.daily.body', String(g.nextCycleDay), ipucu),
        data: { deeplink: DERIN_BAG },
        android: { channelId: kanal, pressAction: { id: 'default' }, sound: 'default' },
      },
      {
        type: TriggerType.TIMESTAMP,
        timestamp: teslim,
        alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE },
      },
    );
    return true;
  } catch {
    return false;
  }
};

/** iOS toggle kapısı: claim, açılış ve anahtar açılışı yalnız anahtar açıksa kurar. */
export const hatirlaticiKur = async (g: HatirlaticiGirdisi): Promise<boolean> =>
  (await hatirlaticiAyariOku()) ? hatirlaticiPlanla(g) : false;

/** iOS `cancel()` — anahtar kapanınca, çıkışta ve hesap silmede. */
export const hatirlaticiIptal = () => notifee.cancelTriggerNotification(HATIRLATICI_KIMLIK).catch(() => undefined);

const bizim = (b?: Notification) => b?.data?.deeplink === DERIN_BAG;
let dokunusDinleyici: (() => void) | undefined;

/**
 * iOS `AppDelegate.didReceive` → `requestPresentation(source: .notif)`. Soğuk açılış
 * (`getInitialNotification`) + ön plan basışı; arka plandaki basış `hatirlaticiArkaPlan`
 * üstünden aynı dinleyiciye düşer. Dönüş: aboneliği bırak.
 */
export const hatirlaticiDokunusu = (ac: () => void): (() => void) => {
  dokunusDinleyici = ac;
  notifee
    .getInitialNotification()
    .then(r => {
      if (bizim(r?.notification)) ac();
    })
    .catch(() => undefined);
  const birak = notifee.onForegroundEvent(({ type, detail }) => {
    if (type === EventType.PRESS && bizim(detail.notification)) ac();
  });
  return () => {
    if (dokunusDinleyici === ac) dokunusDinleyici = undefined;
    birak();
  };
};

/** `index.js` — kütüphane arka plan olay işleyicisi ister; basış yaşayan dinleyiciye gider. */
export const hatirlaticiArkaPlan = () =>
  notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS && bizim(detail.notification)) dokunusDinleyici?.();
  });
