/**
 * Blok 123 · 22 sa STREAK hatırlatıcısı — iOS ebcd7751 `LFAStreakReminderScheduler`
 * + `LFAOmegatsuResultHost` §29.4 + `NotificationsSettingsView` + `OrdersViewModel`
 * `convergenceReminderOverride` eşi. Kütüphane `react-native-notify-kit`in kendi
 * jest sahtesi; izin okuması ve sorgu önbelleği sahte. Örnek veri yalnız testte.
 */
const mockStandings: { deger: unknown } = { deger: undefined };
jest.mock('../../src/providers/QueryProvider', () => ({
  queryClient: { invalidateQueries: jest.fn(), getQueryData: jest.fn(() => mockStandings.deger) },
}));
jest.mock('../../src/sk/ekranlar/ayarlar/bildirimIzni', () => ({
  izinDurumu: jest.fn(async () => 'izinli'),
  izinIste: jest.fn(async () => 'izinli'),
  sistemAyarlariniAc: jest.fn(),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, { AlarmType, EventType, TriggerType } from 'react-native-notify-kit';
import { Platform } from 'react-native';
import i18next from 'i18next';
import * as izin from '../../src/sk/ekranlar/ayarlar/bildirimIzni';
import { SheetAPI } from '../../src/store/sheetStore';
import {
  ESIK_MS,
  HATIRLATICI_KIMLIK,
  RED_KOPRUSU_ANAHTARI,
  SON_SERI_ANAHTARI,
  SON_ZINCIR_ANAHTARI,
  STREAK_AYAR_ANAHTARI,
  STREAK_D3_KIMLIK,
  STREAK_D3_MS,
  STREAK_DERIN_BAG,
  STREAK_KANAL_KIMLIK,
  STREAK_KIMLIK,
  STREAK_SURE_MS,
  hatirlaticiArkaPlan,
  hatirlaticiDokunusu,
  hatirlaticiIptal,
  streakAyariOku,
  streakDokunusu,
  streakIptal,
  streakPlanla,
} from '../../src/sk/ekranlar/gunlukDonus/hatirlatici';
import { streakAcilistaGeriKur, streakKalanSureyleKur, streakZinciri } from '../../src/components/LFA/streakHatirlatici';
import { kapanisHatirlatmasi } from '../../src/sk/ekranlar/lonca/orders/hesap';
import type { OrderStandings } from '../../src/sk/ekranlar/lonca/servis/tipler';

const n = notifee as unknown as Record<string, jest.Mock>;
const iz = izin as jest.Mocked<typeof izin>;
const SIMDI = Date.parse('2026-10-09T08:00:00.000Z');
const SA = 3600 * 1000;

/** Sunucu DTO şeklinde: yarış gerçekten yakın (lider 1000, ben 900 → %10), kesim SIMDI + 22 sa + 6 sa. */
const YAKIN: OrderStandings = {
  available: true,
  weekKey: '2026-10-05',
  settlementAt: new Date(SIMDI + 28 * SA).toISOString(),
  orders: [
    { order: 'BUSHIDO', perCapita: 1000, members: 4, points: 4000 },
    { order: 'TEMPEST', perCapita: 900, members: 3, points: 2700 },
  ],
  me: { order: 'TEMPEST', points: 10, rank: 2 },
};

const surum = (os: string, v: number) => {
  Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
  Object.defineProperty(Platform, 'Version', { get: () => v, configurable: true });
};
const ilkOS = Platform.OS;
const ilkSurum = Platform.Version as number;

beforeAll(async () => {
  await i18next.init({ lng: 'en', resources: {} });
});

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  iz.izinDurumu.mockResolvedValue('izinli');
  mockStandings.deger = undefined;
  i18next.changeLanguage('en');
  surum(ilkOS, ilkSurum);
});

const kurulan = () => n.createTriggerNotification.mock.calls.map(c => ({ b: c[0], t: c[1] }));

describe('sabitler (iOS `LFAStreakReminderScheduler`)', () => {
  it('22 sa · D3 72 sa · alt sınır 60 sn · derin bağ lfa_play', () => {
    expect(STREAK_SURE_MS).toBe(22 * SA);
    expect(STREAK_D3_MS).toBe(72 * SA);
    expect(ESIK_MS).toBe(60 * 1000);
    expect(STREAK_DERIN_BAG).toBe('lfa_play');
  });
  it('kimlikler Daily Return’den ayrı (biri ötekini silmez)', () => {
    expect([STREAK_KIMLIK, STREAK_D3_KIMLIK]).toEqual(['lfa.streak.reminder', 'lfa.streak.reminder.d3']);
    expect([STREAK_KIMLIK, STREAK_D3_KIMLIK]).not.toContain(HATIRLATICI_KIMLIK);
    expect(STREAK_KANAL_KIMLIK).toBe('lfa.streak');
  });
});

describe('planlama (iOS `schedule(afterSeconds:orderOverride:)`)', () => {
  it('izinli → iki slot BİRLİKTE silinir, SONRA 22 sa + 72 sa D3 kurulur; kesin olmayan alarm', async () => {
    expect(await streakPlanla(STREAK_SURE_MS, undefined, SIMDI)).toBe(true);
    expect(n.cancelTriggerNotifications).toHaveBeenCalledWith([STREAK_KIMLIK, STREAK_D3_KIMLIK]);
    expect(n.cancelTriggerNotifications.mock.invocationCallOrder[0]).toBeLessThan(n.createTriggerNotification.mock.invocationCallOrder[0]);
    const [ana, d3] = kurulan();
    expect(ana.b).toMatchObject({
      id: STREAK_KIMLIK,
      title: 'Your streak is at risk',
      body: 'Complete one Omegatsu today to keep the streak alive.',
      data: { deeplink: 'lfa_play' },
      android: { channelId: STREAK_KANAL_KIMLIK },
    });
    expect(ana.t).toEqual({ type: TriggerType.TIMESTAMP, timestamp: SIMDI + 22 * SA, alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE } });
    expect(d3.b).toMatchObject({ id: STREAK_D3_KIMLIK, title: 'The dōjō holds your place', body: 'One Omegatsu reopens the chain.' });
    expect(d3.b.data).toBeUndefined(); // iOS D3 `userInfo` boş: uygulamayı açar, rota yok
    expect(d3.t.timestamp).toBe(SIMDI + 72 * SA);
    expect(n.createChannel).toHaveBeenCalledWith(expect.objectContaining({ id: 'lfa.streak', name: 'Streak Reminder' }));
  });
  it('TR metni iOS tr ile aynı', async () => {
    i18next.changeLanguage('tr');
    await streakPlanla(STREAK_SURE_MS, undefined, SIMDI);
    const [ana, d3] = kurulan();
    expect([ana.b.title, ana.b.body]).toEqual(["Streak'in risk altında", "Streak'i canlı tutmak için bugün bir Omegatsu tamamla."]);
    expect([d3.b.title, d3.b.body]).toEqual(['Dōjō yerini tutuyor', 'Tek bir Omegatsu zinciri yeniden açar.']);
  });
  it('Convergence sözü verilirse onu taşır, D3 EKLENMEZ ama eski D3 yine silinir', async () => {
    await streakPlanla(STREAK_SURE_MS, { title: 'T', body: 'B' }, SIMDI);
    expect(n.cancelTriggerNotifications).toHaveBeenCalledWith([STREAK_KIMLIK, STREAK_D3_KIMLIK]);
    expect(kurulan()).toHaveLength(1);
    expect(kurulan()[0].b).toMatchObject({ id: STREAK_KIMLIK, title: 'T', body: 'B' });
  });
  it('60 sn’den kısa süre 60 sn’ye çekilir (iOS `max(seconds, 60)`)', async () => {
    await streakPlanla(5_000, undefined, SIMDI);
    expect(kurulan()[0].t.timestamp).toBe(SIMDI + 60_000);
  });
  it('izin sorulmadıysa SESSİZ: kurulmaz, köprü yok, İZİN İSTENMEZ', async () => {
    iz.izinDurumu.mockResolvedValue('sorulmadi');
    const ac = jest.spyOn(SheetAPI, 'open');
    expect(await streakPlanla(STREAK_SURE_MS, undefined, SIMDI)).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
    expect(ac).not.toHaveBeenCalled();
    expect(iz.izinIste).not.toHaveBeenCalled();
  });
  it('reddedildiyse köprü Daily Return ile ORTAK ve ömürde bir (iOS tek `NotificationDeniedBridge`)', async () => {
    iz.izinDurumu.mockResolvedValue('reddedildi');
    const ac = jest.spyOn(SheetAPI, 'open');
    await streakPlanla(STREAK_SURE_MS, undefined, SIMDI);
    await streakPlanla(STREAK_SURE_MS, undefined, SIMDI);
    expect(ac).toHaveBeenCalledTimes(1);
    expect(await AsyncStorage.getItem(RED_KOPRUSU_ANAHTARI)).toBe('true');
  });
  it('iptal yalnız iki streak slotunu söker; Daily Return iptali streak’e dokunmaz', async () => {
    await streakIptal();
    expect(n.cancelTriggerNotifications).toHaveBeenCalledWith([STREAK_KIMLIK, STREAK_D3_KIMLIK]);
    expect(n.cancelTriggerNotification).not.toHaveBeenCalled();
    jest.clearAllMocks();
    await hatirlaticiIptal();
    expect(n.cancelTriggerNotification).toHaveBeenCalledWith(HATIRLATICI_KIMLIK);
    expect(n.cancelTriggerNotifications).not.toHaveBeenCalled();
  });
});

describe('ayar (iOS `@AppStorage("lfaStreakRemindersEnabled") = true` + KARAR 86)', () => {
  it('kayıt yoksa açık; "false" kapalı', async () => {
    expect(await streakAyariOku()).toBe(true);
    await AsyncStorage.setItem(STREAK_AYAR_ANAHTARI, 'false');
    expect(await streakAyariOku()).toBe(false);
  });
  it('Android API 32, kayıt yok → KAPALI; oyuncu açtıysa açık; okuma yazmaz', async () => {
    surum('android', 32);
    expect(await streakAyariOku()).toBe(false);
    expect(await AsyncStorage.getItem(STREAK_AYAR_ANAHTARI)).toBeNull();
    await AsyncStorage.setItem(STREAK_AYAR_ANAHTARI, 'true');
    expect(await streakAyariOku()).toBe(true);
  });
  it('Android API 33, kayıt yok → açık', async () => {
    surum('android', 33);
    expect(await streakAyariOku()).toBe(true);
  });
});

describe('tetik (iOS `LFAOmegatsuResultHost` §29.4)', () => {
  it('seri yok / 0 → hiçbir şey (kurulum yok, son zincir yazılmaz)', async () => {
    await streakZinciri(undefined, SIMDI);
    await streakZinciri(0, SIMDI);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem(SON_ZINCIR_ANAHTARI)).toBeNull();
  });
  it('seri > 0 → 22 sa kurulur + son zincir anı (sn) ve seri yazılır', async () => {
    await streakZinciri(3, SIMDI);
    expect(kurulan()[0].t.timestamp).toBe(SIMDI + 22 * SA);
    expect(await AsyncStorage.getItem(SON_ZINCIR_ANAHTARI)).toBe(String(SIMDI / 1000));
    expect(await AsyncStorage.getItem(SON_SERI_ANAHTARI)).toBe('3');
  });
  it('anahtar kapalıysa kurulmaz ama son zincir yine yazılır (sonra açan kalan süreyle kurar)', async () => {
    await AsyncStorage.setItem(STREAK_AYAR_ANAHTARI, 'false');
    await streakZinciri(2, SIMDI);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem(SON_SERI_ANAHTARI)).toBe('2');
  });
  it('Android ≤ 12, oyuncu açmadı → zincir dürtmez (KARAR 86)', async () => {
    surum('android', 30);
    await streakZinciri(5, SIMDI);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('önbellekte gerçek yakın yarış + yakın kesim → Convergence sözü, D3 yok', async () => {
    mockStandings.deger = YAKIN;
    await streakZinciri(4, SIMDI);
    expect(kurulan()).toHaveLength(1);
    expect(kurulan()[0].b).toMatchObject({ title: 'The Convergence closes soon', body: "the Stormborn's week is nearly settled — every chain still counts." });
  });
});

describe('ayar açılışı: KALAN süre (iOS `remaining = 22 sa − geçen`, > 60 sn)', () => {
  it('son zincir yoksa kurmaz', async () => {
    expect(await streakKalanSureyleKur(SIMDI)).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('2 sa önce zincir → 20 sa sonra', async () => {
    await AsyncStorage.multiSet([[SON_ZINCIR_ANAHTARI, String((SIMDI - 2 * SA) / 1000)], [SON_SERI_ANAHTARI, '3']]);
    expect(await streakKalanSureyleKur(SIMDI)).toBe(true);
    expect(kurulan()[0].t.timestamp).toBe(SIMDI + 20 * SA);
  });
  it('kalan ≤ 60 sn → kurmaz', async () => {
    await AsyncStorage.multiSet([[SON_ZINCIR_ANAHTARI, String((SIMDI - 22 * SA + 30_000) / 1000)], [SON_SERI_ANAHTARI, '3']]);
    expect(await streakKalanSureyleKur(SIMDI)).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('seri 0 kaydı → kurmaz', async () => {
    await AsyncStorage.multiSet([[SON_ZINCIR_ANAHTARI, String((SIMDI - SA) / 1000)], [SON_SERI_ANAHTARI, '0']]);
    expect(await streakKalanSureyleKur(SIMDI)).toBe(false);
  });
});

describe('Android açılışta geri kurma (iOS’ta yok: "zorla durdur" alarmı siler)', () => {
  beforeEach(async () => {
    await AsyncStorage.multiSet([[SON_ZINCIR_ANAHTARI, String((SIMDI - 2 * SA) / 1000)], [SON_SERI_ANAHTARI, '3']]);
  });
  it('22 sa slotu bekliyorsa dokunmaz', async () => {
    n.getTriggerNotificationIds.mockResolvedValueOnce([STREAK_KIMLIK]);
    expect(await streakAcilistaGeriKur(SIMDI)).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('beklemiyorsa kalan süreyle kurar; izin istemez', async () => {
    n.getTriggerNotificationIds.mockResolvedValueOnce([HATIRLATICI_KIMLIK]);
    expect(await streakAcilistaGeriKur(SIMDI)).toBe(true);
    expect(kurulan()[0].t.timestamp).toBe(SIMDI + 20 * SA);
    expect(iz.izinIste).not.toHaveBeenCalled();
  });
  it('anahtar kapalıysa kurmaz', async () => {
    await AsyncStorage.setItem(STREAK_AYAR_ANAHTARI, 'false');
    n.getTriggerNotificationIds.mockResolvedValueOnce([]);
    expect(await streakAcilistaGeriKur(SIMDI)).toBe(false);
  });
});

describe('Convergence sözü (iOS `convergenceReminderOverride`) — yalnız sunucu gerçeği', () => {
  const S = (d: Partial<OrderStandings>): OrderStandings => ({ ...YAKIN, ...d });
  it('yakın yarış + kesim hatırlatmadan sonra ≤ 24 sa → söz', () => {
    expect(kapanisHatirlatmasi(YAKIN, 22 * SA, SIMDI)).toEqual({
      title: 'The Convergence closes soon',
      body: "the Stormborn's week is nearly settled — every chain still counts.",
    });
  });
  it('standings yok / kapalı / Order yok / kesim yok → null', () => {
    expect(kapanisHatirlatmasi(undefined, 22 * SA, SIMDI)).toBeNull();
    expect(kapanisHatirlatmasi(S({ available: false }), 22 * SA, SIMDI)).toBeNull();
    expect(kapanisHatirlatmasi(S({ me: null }), 22 * SA, SIMDI)).toBeNull();
    expect(kapanisHatirlatmasi(S({ settlementAt: null }), 22 * SA, SIMDI)).toBeNull();
  });
  it('kesim hatırlatmadan önce ya da 24 sa’ten uzak → null', () => {
    expect(kapanisHatirlatmasi(S({ settlementAt: new Date(SIMDI + 21 * SA).toISOString() }), 22 * SA, SIMDI)).toBeNull();
    expect(kapanisHatirlatmasi(S({ settlementAt: new Date(SIMDI + 22 * SA + 24 * SA + 1000).toISOString() }), 22 * SA, SIMDI)).toBeNull();
    expect(kapanisHatirlatmasi(S({ settlementAt: new Date(SIMDI + 46 * SA).toISOString() }), 22 * SA, SIMDI)).not.toBeNull();
  });
  it('yarış uzaksa (> %15) → null', () => {
    const uzak = S({ orders: [{ order: 'BUSHIDO', perCapita: 1000, members: 1, points: 1000 }, { order: 'TEMPEST', perCapita: 800, members: 1, points: 800 }] });
    expect(kapanisHatirlatmasi(uzak, 22 * SA, SIMDI)).toBeNull();
  });
  // iOS 163 (a769d055 `OrdersViewModel`): halk adı dördü de TABLODAN (`purchase.orders.people.*`);
  // EN bayt bayt eski söz, TR'de "the" taşınmaz, tanınmayan Order "Order'ın".
  it('tanınmayan Order → "your Order"; TR söz iOS tr (halk adı tablodan)', () => {
    const yabanci = S({
      orders: [{ order: 'BUSHIDO', perCapita: 1000, members: 1, points: 1000 }, { order: 'NOVA', perCapita: 950, members: 1, points: 950 }],
      me: { order: 'NOVA', points: 1, rank: 2 },
    });
    expect(kapanisHatirlatmasi(yabanci, 22 * SA, SIMDI)?.body).toBe("your Order's week is nearly settled — every chain still counts.");
    i18next.changeLanguage('tr');
    expect(kapanisHatirlatmasi(YAKIN, 22 * SA, SIMDI)).toEqual({
      title: 'The Convergence yakında kapanıyor',
      body: 'Stormborn haftası neredeyse kapanıyor — her zincir hâlâ sayılıyor.',
    });
    expect(kapanisHatirlatmasi(yabanci, 22 * SA, SIMDI)?.body).toBe("Order'ın haftası neredeyse kapanıyor — her zincir hâlâ sayılıyor.");
  });
});

describe('dokunuş (iOS `deeplink: lfa_play` → LFA)', () => {
  it('ön plan: lfa_play basışı yalnız streak dinleyicisini, daily_return yalnız Daily Return’ü açar', () => {
    const streak = jest.fn();
    const gunluk = jest.fn();
    streakDokunusu(streak);
    hatirlaticiDokunusu(gunluk);
    const [s, g] = n.onForegroundEvent.mock.calls.map(c => c[0]);
    for (const dinle of [s, g]) {
      dinle({ type: EventType.PRESS, detail: { notification: { data: { deeplink: 'lfa_play' } } } });
    }
    expect(streak).toHaveBeenCalledTimes(1);
    expect(gunluk).not.toHaveBeenCalled();
    for (const dinle of [s, g]) {
      dinle({ type: EventType.PRESS, detail: { notification: { data: { deeplink: 'daily_return' } } } });
    }
    expect(streak).toHaveBeenCalledTimes(1);
    expect(gunluk).toHaveBeenCalledTimes(1);
  });
  it('arka plan basışı derin bağın dinleyicisine gider; D3 (derin bağsız) hiçbirini açmaz', async () => {
    const streak = jest.fn();
    const gunluk = jest.fn();
    streakDokunusu(streak);
    hatirlaticiDokunusu(gunluk);
    hatirlaticiArkaPlan();
    const arka = n.onBackgroundEvent.mock.calls[0][0];
    await arka({ type: EventType.PRESS, detail: { notification: { id: STREAK_D3_KIMLIK } } });
    expect(streak).not.toHaveBeenCalled();
    await arka({ type: EventType.PRESS, detail: { notification: { data: { deeplink: 'lfa_play' } } } });
    expect(streak).toHaveBeenCalledTimes(1);
    expect(gunluk).not.toHaveBeenCalled();
  });
  it('soğuk açılış: iki abone TEK `getInitialNotification` sözünü paylaşır (Android ilk çağrıda tüketir); yalnız bildirimin sahibi açılır, bir kez', async () => {
    await jest.isolateModulesAsync(async () => {
      const nk = require('react-native-notify-kit').default as Record<string, jest.Mock>;
      nk.getInitialNotification.mockResolvedValueOnce({ notification: { data: { deeplink: 'lfa_play' } }, pressAction: { id: 'default' } });
      const h = require('../../src/sk/ekranlar/gunlukDonus/hatirlatici');
      const gunluk = jest.fn();
      const streak = jest.fn();
      h.hatirlaticiDokunusu(gunluk);
      const birak = h.streakDokunusu(streak);
      for (let i = 0; i < 6; i++) await new Promise(r => setImmediate(r));
      expect(nk.getInitialNotification).toHaveBeenCalledTimes(1);
      expect(streak).toHaveBeenCalledTimes(1);
      expect(gunluk).not.toHaveBeenCalled();
      // Yeniden bağlanan abone (çıkış → giriş) eski dokunuşu yeniden açmaz.
      birak();
      const streak2 = jest.fn();
      h.streakDokunusu(streak2);
      for (let i = 0; i < 6; i++) await new Promise(r => setImmediate(r));
      expect(streak2).not.toHaveBeenCalled();
    });
  });
});
