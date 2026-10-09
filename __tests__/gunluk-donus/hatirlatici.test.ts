/**
 * Blok 121 · Daily Return hatırlatıcı — iOS ebcd7751 `DailyReturnReminderScheduler`
 * eşi. Kütüphane `react-native-notify-kit`in kendi jest sahtesi (`tools/jest/setup.js`);
 * izin okuması sahte. Örnek veri yalnız testte, Server DTO şeklinde.
 */
type Yanit = { data?: unknown; error?: { status?: number; message?: string; code?: string } };
const mockYanitlar: Record<string, Yanit> = {};
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => Promise.resolve(mockYanitlar[`GET ${yol}`] ?? { error: { status: 404, message: 'yok' } }),
    post: (yol: string) => Promise.resolve(mockYanitlar[`POST ${yol}`] ?? { error: { status: 404, message: 'yok' } }),
  },
}));
jest.mock('../../src/providers/QueryProvider', () => ({ queryClient: { invalidateQueries: jest.fn() } }));
jest.mock('../../src/sk/ekranlar/ayarlar/bildirimIzni', () => ({
  izinDurumu: jest.fn(async () => 'izinli'),
  izinIste: jest.fn(async () => 'izinli'),
  sistemAyarlariniAc: jest.fn(),
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, { AlarmType, EventType, TriggerType } from 'react-native-notify-kit';
import { PermissionsAndroid, Platform } from 'react-native';
import i18next from 'i18next';
import * as izin from '../../src/sk/ekranlar/ayarlar/bildirimIzni';
import { SheetAPI } from '../../src/store/sheetStore';
import {
  AYAR_ANAHTARI,
  ESIK_MS,
  HATIRLATICI_KIMLIK,
  KANAL_KIMLIK,
  PENCERE_BAS,
  PENCERE_SON,
  RED_KOPRUSU_ANAHTARI,
  TAVAN_MS,
  IZIN_PENCERESI_API,
  hatirlaticiAyariOku,
  hatirlaticiDokunusu,
  izinKurulumla,
  hatirlaticiGirdisi,
  hatirlaticiIptal,
  hatirlaticiKur,
  hatirlaticiPlanla,
  insaniTeslim,
  odulIpucu,
} from '../../src/sk/ekranlar/gunlukDonus/hatirlatici';
import { useGunlukDonus } from '../../src/store/gunlukDonusStore';
import type { GunlukDonusEv } from '../../src/services/gunlukDonus/gunlukDonus.service';

const n = notifee as unknown as Record<string, jest.Mock>;
const iz = izin as jest.Mocked<typeof izin>;
const bosalt = async () => {
  for (let i = 0; i < 8; i++) await new Promise(r => setImmediate(r));
};
/** Yerel saatle tarih (pencere yerel saate göredir — iOS `Calendar.current`). */
const yerel = (g: number, s: number, d = 0) => new Date(2026, 9, g, s, d, 0, 0).getTime();

const IZ = (day: number, gold: number, state: string) => ({ day, gold, items: [], milestone: false, state });
const EV: GunlukDonusEv = {
  available: true,
  serverNow: '2026-10-08T10:00:00.000Z',
  today: { dateKey: '2026-10-08', cycleDay: 3, claimable: false, claimed: true, nextClaimAt: '2026-10-09T00:00:00.000Z' },
  streak: { current: 3, longest: 4 },
  track: [IZ(1, 5, 'claimed'), IZ(2, 6, 'claimed'), IZ(3, 7, 'claimed'), IZ(4, 50, 'next')],
};

beforeAll(async () => {
  await i18next.init({ lng: 'en', resources: {} });
});

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  iz.izinDurumu.mockResolvedValue('izinli');
  i18next.changeLanguage('en');
});

describe('insani pencere (iOS Z-13 `humaneDelivery`)', () => {
  it('sabitler iOS ile aynı: 10–21, tavan +20 sa, eşik 60 sn', () => {
    expect([PENCERE_BAS, PENCERE_SON]).toEqual([10, 21]);
    expect(TAVAN_MS).toBe(20 * 3600 * 1000);
    expect(ESIK_MS).toBe(60 * 1000);
  });
  it.each([
    ['pencere içi 14:30 → aynen', yerel(10, 14, 30), yerel(10, 14, 30)],
    ['10:00 tam → aynen', yerel(10, 10), yerel(10, 10)],
    ['20:59 → aynen', yerel(10, 20, 59), yerel(10, 20, 59)],
    ['03:00 → aynı gün 10:00', yerel(10, 3), yerel(10, 10)],
    ['09:59 → aynı gün 10:00', yerel(10, 9, 59), yerel(10, 10)],
    ['21:00 → ertesi gün 10:00', yerel(10, 21), yerel(11, 10)],
    ['23:30 → ertesi gün 10:00', yerel(10, 23, 30), yerel(11, 10)],
  ])('%s', (_a, reset, beklenen) => {
    expect(insaniTeslim(reset)).toBe(beklenen);
  });
  it('teslim hiçbir zaman reset + 20 sa’yi aşmaz', () => {
    for (let s = 0; s < 24; s++) {
      const r = yerel(10, s, 17);
      expect(insaniTeslim(r) - r).toBeLessThanOrEqual(TAVAN_MS);
      expect(insaniTeslim(r)).toBeGreaterThanOrEqual(r);
    }
  });
});

describe('planlama (iOS `schedule`)', () => {
  const G = { nextClaimAt: new Date(yerel(10, 3)).toISOString(), streakCurrent: 3, nextCycleDay: 4, rewardHint: '+50g waiting' };
  const SIMDI = yerel(9, 22);

  it('izinli → eskiyi siler, SONRA aynı kimlikle tek atış kurar; tetik insani teslim, kesin olmayan alarm', async () => {
    expect(await hatirlaticiPlanla(G, SIMDI)).toBe(true);
    expect(n.cancelTriggerNotification).toHaveBeenCalledWith(HATIRLATICI_KIMLIK);
    expect(n.createTriggerNotification).toHaveBeenCalledTimes(1);
    expect(n.cancelTriggerNotification.mock.invocationCallOrder[0]).toBeLessThan(n.createTriggerNotification.mock.invocationCallOrder[0]);
    const [bildirim, tetik] = n.createTriggerNotification.mock.calls[0];
    expect(bildirim.id).toBe(HATIRLATICI_KIMLIK);
    expect(bildirim.title).toBe('Your Daily Return is ready');
    expect(bildirim.body).toBe('Day 4 reward is ready. +50g waiting.');
    expect(bildirim.data).toEqual({ deeplink: 'daily_return' });
    expect(bildirim.android.channelId).toBe(KANAL_KIMLIK);
    expect(bildirim.android.pressAction).toEqual({ id: 'default' });
    expect(tetik).toEqual({ type: TriggerType.TIMESTAMP, timestamp: yerel(10, 10), alarmManager: { type: AlarmType.SET_AND_ALLOW_WHILE_IDLE } });
    expect(tetik.repeatFrequency).toBeUndefined();
  });
  it('kanal adı ve açıklaması ayar satırının sözü', async () => {
    await hatirlaticiPlanla(G, SIMDI);
    expect(n.createChannel).toHaveBeenCalledWith(expect.objectContaining({ id: KANAL_KIMLIK, name: 'Daily Return', description: 'At reset — "Your Daily Return is ready"' }));
  });
  it('ipucu yoksa gövde ipucusuz (iOS `hintSuffix` boş)', async () => {
    await hatirlaticiPlanla({ ...G, rewardHint: undefined }, SIMDI);
    expect(n.createTriggerNotification.mock.calls[0][0].body).toBe('Day 4 reward is ready.');
  });
  it('TR metni iOS tr ile aynı', async () => {
    i18next.changeLanguage('tr');
    await hatirlaticiPlanla({ ...G, rewardHint: '+50g bekliyor' }, SIMDI);
    const b = n.createTriggerNotification.mock.calls[0][0];
    expect(b.title).toBe('Günlük Dönüşün hazır');
    expect(b.body).toBe('4. gün ödülü hazır. +50g bekliyor.');
  });
  it('teslim 60 sn’den yakın ya da geçmiş → dürüst söz kalmadı, kurulmaz', async () => {
    expect(await hatirlaticiPlanla(G, yerel(10, 10) - 60_000)).toBe(false);
    expect(await hatirlaticiPlanla(G, yerel(10, 11))).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('tarih okunamazsa kurulmaz', async () => {
    expect(await hatirlaticiPlanla({ ...G, nextClaimAt: 'yarın' }, SIMDI)).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('izin sorulmadıysa SESSİZ: kurulmaz, köprü yok, İZİN İSTENMEZ', async () => {
    const istek = jest.spyOn(PermissionsAndroid, 'request');
    iz.izinDurumu.mockResolvedValue('sorulmadi');
    expect(await hatirlaticiPlanla(G, SIMDI)).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
    expect(iz.izinIste).not.toHaveBeenCalled();
    expect(istek).not.toHaveBeenCalled();
    expect(await AsyncStorage.getItem(RED_KOPRUSU_ANAHTARI)).toBeNull();
  });
  it('reddedildiyse köprü ömürde BİR kez (iOS `NotificationDeniedBridge`)', async () => {
    const ac = jest.spyOn(SheetAPI, 'open');
    iz.izinDurumu.mockResolvedValue('reddedildi');
    await hatirlaticiPlanla(G, SIMDI);
    await hatirlaticiPlanla(G, SIMDI);
    expect(ac).toHaveBeenCalledTimes(1);
    expect(ac.mock.calls[0][1]).toEqual(expect.objectContaining({ title: "Reminders can't reach you" }));
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('iptal aynı kimliği söker', async () => {
    await hatirlaticiIptal();
    expect(n.cancelTriggerNotification).toHaveBeenCalledWith(HATIRLATICI_KIMLIK);
  });
});

describe('ayar anahtarı (iOS `@AppStorage("dailyReturnRemindersEnabled") = true`)', () => {
  it('kayıt yoksa açık; "false" kapalı', async () => {
    expect(await hatirlaticiAyariOku()).toBe(true);
    await AsyncStorage.setItem(AYAR_ANAHTARI, 'false');
    expect(await hatirlaticiAyariOku()).toBe(false);
  });
  it('kapalıyken `hatirlaticiKur` hiçbir şey kurmaz', async () => {
    await AsyncStorage.setItem(AYAR_ANAHTARI, 'false');
    expect(await hatirlaticiKur(hatirlaticiGirdisi(EV)!)).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
});

/**
 * KARAR 86 (Blok 123) — Android 12 ve altında izin kurulumla gelir; oyuncu hiçbir
 * şey onaylamadı → "hiç yazılmamış" varsayılan KAPALI. API ≥ 33: iOS varsayılanı.
 */
describe('KARAR 86 — Android ≤ 12 varsayılan kapalı', () => {
  const surum = (os: string, v: number) => {
    Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
    Object.defineProperty(Platform, 'Version', { get: () => v, configurable: true });
  };
  const ilkOS = Platform.OS;
  const ilkSurum = Platform.Version;
  afterEach(() => surum(ilkOS, ilkSurum as number));

  it('eşik izin penceresinin eşiği: API 33', () => {
    expect(IZIN_PENCERESI_API).toBe(33);
    surum('android', 32);
    expect(izinKurulumla()).toBe(true);
    surum('android', 33);
    expect(izinKurulumla()).toBe(false);
    surum('ios', 17);
    expect(izinKurulumla()).toBe(false);
  });
  it('API 32 (Android 12L), kayıt yok → KAPALI; claim kurmaz', async () => {
    surum('android', 32);
    expect(await hatirlaticiAyariOku()).toBe(false);
    expect(await hatirlaticiKur(hatirlaticiGirdisi(EV)!)).toBe(false);
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('API 26, kayıt yok → KAPALI', async () => {
    surum('android', 26);
    expect(await hatirlaticiAyariOku()).toBe(false);
  });
  it('API 32 ama oyuncu açmış ("true") → açık, kurar', async () => {
    surum('android', 32);
    await AsyncStorage.setItem(AYAR_ANAHTARI, 'true');
    expect(await hatirlaticiAyariOku()).toBe(true);
    expect(await hatirlaticiKur({ ...hatirlaticiGirdisi(EV)!, nextClaimAt: '2099-01-01T12:00:00.000Z' })).toBe(true);
  });
  it('API 33, kayıt yok → iOS varsayılanı AÇIK; "false" kapalı', async () => {
    surum('android', 33);
    expect(await hatirlaticiAyariOku()).toBe(true);
    await AsyncStorage.setItem(AYAR_ANAHTARI, 'false');
    expect(await hatirlaticiAyariOku()).toBe(false);
  });
  it('okuma varsayılanı YAZMAZ (kayıtlı değer korunur, hiç yazılmamış kalır)', async () => {
    surum('android', 32);
    await hatirlaticiAyariOku();
    expect(await AsyncStorage.getItem(AYAR_ANAHTARI)).toBeNull();
  });
});

describe('girdi (iOS `rescheduleReturnReminderFromCurrentState` + `rewardHint`)', () => {
  it('bugün alındıysa: sonraki döngü günü + yarının altını', () => {
    expect(hatirlaticiGirdisi(EV)).toEqual({ nextClaimAt: '2026-10-09T00:00:00.000Z', streakCurrent: 3, nextCycleDay: 4, rewardHint: '+50g waiting' });
  });
  it('döngü sonu 28 → 1', () => {
    const ev = { ...EV, today: { ...EV.today!, cycleDay: 28 }, track: undefined };
    expect(hatirlaticiGirdisi(ev)?.nextCycleDay).toBe(1);
  });
  it('alınmadıysa / nextClaimAt yoksa / seri yoksa → yok', () => {
    expect(hatirlaticiGirdisi({ ...EV, today: { ...EV.today!, claimed: false } })).toBeUndefined();
    const t = { ...EV.today! };
    delete t.nextClaimAt;
    expect(hatirlaticiGirdisi({ ...EV, today: t })).toBeUndefined();
    expect(hatirlaticiGirdisi({ ...EV, streak: undefined })).toBeUndefined();
    expect(hatirlaticiGirdisi(undefined)).toBeUndefined();
  });
  it('altın 0 ya da gün yoksa ipucu yok', () => {
    expect(odulIpucu({ ...EV, track: [IZ(4, 0, 'next')] }, 4)).toBeUndefined();
    expect(odulIpucu(EV, 9)).toBeUndefined();
  });
});

describe('akış', () => {
  const TAHSIL = {
    claimed: true,
    alreadyClaimed: false,
    day: 3,
    milestone: false,
    reward: { gold: 7, items: [] },
    streak: { current: 3, longest: 4 },
    nextCycleDay: 4,
    nextClaimAt: new Date(Date.now() + 26 * 3600 * 1000).toISOString(),
    serverNow: new Date().toISOString(),
  };
  const EV_ACIK = { ...EV, today: { dateKey: 'd', cycleDay: 3, claimable: true, claimed: false, rewardEligible: true } };
  beforeEach(() => {
    for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
    useGunlukDonus.setState({ home: EV_ACIK, tahsilEdiliyor: false, sahneAcik: false, bekleyenTac: undefined });
  });

  it('claim (claimed) → sunucu nextClaimAt ile kurulur', async () => {
    mockYanitlar['POST /daily-return/claim'] = { data: TAHSIL };
    await useGunlukDonus.getState().claim();
    await bosalt();
    expect(n.createTriggerNotification).toHaveBeenCalledTimes(1);
    expect(n.createTriggerNotification.mock.calls[0][1].timestamp).toBe(insaniTeslim(Date.parse(TAHSIL.nextClaimAt)));
    expect(n.createTriggerNotification.mock.calls[0][0].body).toBe('Day 4 reward is ready. +50g waiting.');
  });
  it('alreadyClaimed → kurulmaz (iOS yalnız `r.claimed` dalı)', async () => {
    mockYanitlar['POST /daily-return/claim'] = { data: { ...TAHSIL, claimed: false, alreadyClaimed: true } };
    await useGunlukDonus.getState().claim();
    await bosalt();
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('anahtar kapalıysa claim kurmaz', async () => {
    await AsyncStorage.setItem(AYAR_ANAHTARI, 'false');
    mockYanitlar['POST /daily-return/claim'] = { data: TAHSIL };
    await useGunlukDonus.getState().claim();
    await bosalt();
    expect(n.createTriggerNotification).not.toHaveBeenCalled();
  });
  it('uygulama açılışı: ilk taze okumadan sonra BİR kez yeniden planlar (Android zorla durdurmada alarm silinir)', async () => {
    const ev = { ...EV, today: { ...EV.today!, nextClaimAt: TAHSIL.nextClaimAt } };
    mockYanitlar['GET /daily-return/home'] = { data: ev };
    await useGunlukDonus.getState().fetch();
    await bosalt();
    await useGunlukDonus.getState().fetch();
    await bosalt();
    expect(n.createTriggerNotification).toHaveBeenCalledTimes(1);
  });
});

describe('dokunuş → sahne (iOS `deeplink: daily_return`)', () => {
  it('ön planda bizim bildirime basış açar, başkasınınki açmaz', async () => {
    const ac = jest.fn();
    hatirlaticiDokunusu(ac);
    const dinle = n.onForegroundEvent.mock.calls[0][0];
    dinle({ type: EventType.PRESS, detail: { notification: { data: { deeplink: 'baska' } } } });
    dinle({ type: EventType.DELIVERED, detail: { notification: { data: { deeplink: 'daily_return' } } } });
    expect(ac).not.toHaveBeenCalled();
    dinle({ type: EventType.PRESS, detail: { notification: { data: { deeplink: 'daily_return' } } } });
    expect(ac).toHaveBeenCalledTimes(1);
  });
  it('soğuk açılış bildirimden olduysa açar', async () => {
    // Blok 123: soğuk açılış sözü modül başına TEK (Android ilk çağrıda tüketir) → taze modül.
    await jest.isolateModulesAsync(async () => {
      const nk = require('react-native-notify-kit').default as Record<string, jest.Mock>;
      nk.getInitialNotification.mockResolvedValueOnce({ notification: { data: { deeplink: 'daily_return' } }, pressAction: { id: 'default' } });
      const h = require('../../src/sk/ekranlar/gunlukDonus/hatirlatici');
      const ac = jest.fn();
      h.hatirlaticiDokunusu(ac);
      await bosalt();
      expect(ac).toHaveBeenCalledTimes(1);
    });
  });
});
