/**
 * A-15 · dört ekranın DAVRANIŞI (iOS hükümleri): servis ve Firebase sahte,
 * ekranlar gerçek. Ölçülen: izin üç yolu, rıza kapısı, 1,2 sn teyitli kayıt,
 * okuma/yazma düşüşü sesli, SIGNAL korunur, yerel hatırlatmalar dürüst kilitli;
 * grafik paneli tüketicisiz kanalda kilitli; şifre akışı ekrandan atmaz;
 * istatistik sıfır yasası.
 */
import React from 'react';
import { Platform, StyleSheet } from 'react-native';

jest.mock('i18next', () => ({ language: 'en', t: (k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? k }));
const mockGeri = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ goBack: mockGeri, navigate: jest.fn() }),
}));
const mockAuth: { currentUser: null | { uid: string; email: string | null } } = { currentUser: null };
jest.mock('@react-native-firebase/auth', () => {
  const mod = {
    __esModule: true,
    getAuth: jest.fn(() => mockAuth),
    getIdToken: jest.fn(async () => null),
    onAuthStateChanged: jest.fn(() => jest.fn()),
    reauthenticateWithCredential: jest.fn(async () => undefined),
    updatePassword: jest.fn(async () => undefined),
    sendPasswordResetEmail: jest.fn(async () => undefined),
    EmailAuthProvider: { credential: jest.fn((e: string, p: string) => ({ e, p })) },
  };
  return { ...mod, default: Object.assign(() => mockAuth, mod) };
});
jest.mock('../servis', () => ({
  ...jest.requireActual('../servis'),
  tercihleriOku: jest.fn(),
  tercihleriYaz: jest.fn(),
  rizaOku: jest.fn(),
  rizaVer: jest.fn(),
  rizaGeriAl: jest.fn(),
  istatistikOku: jest.fn(),
}));
jest.mock('../../../../hook/usePushNotification', () => ({
  pushCihaziniKaydet: jest.fn(async () => true),
}));
jest.mock('../bildirimIzni', () => ({
  izinDurumu: jest.fn(async () => 'izinli'),
  izinIste: jest.fn(async () => 'izinli'),
  sistemAyarlariniAc: jest.fn(),
}));

import ReactTestRenderer, { act, type ReactTestInstance } from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as auth from '@react-native-firebase/auth';
import * as servis from '../servis';
import * as izin from '../bildirimIzni';
import { pushCihaziniKaydet } from '../../../../hook/usePushNotification';
import notifee from 'react-native-notify-kit';
import { BildirimAyarlari } from '../BildirimAyarlari';
import { useGunlukDonus } from '../../../../store/gunlukDonusStore';
import { GrafikAyarlari } from '../GrafikAyarlari';
import { SifreGuncelle } from '../SifreGuncelle';
import { Istatistik } from '../Istatistik';
import en from '../dil/en.json';
import { VARSAYILAN, __tuketicileriSifirla, efektTuketicisiKaydet, useEfektAyarlari } from '../efekt';

const s = servis as jest.Mocked<typeof servis>;
const iz = izin as jest.Mocked<typeof izin>;
const fa = auth as unknown as Record<string, jest.Mock> & { EmailAuthProvider: { credential: jest.Mock } };

const RIZA_YOK = { granted: false, grantedAt: null, revokedAt: null, textVersion: null, currentTextVersion: 'v1', needsRenewal: false };
const RIZA_VAR = { ...RIZA_YOK, granted: true, grantedAt: '2026-10-01T00:00:00.000Z', textVersion: 'v1' };
const TERCIH = {
  userId: 'u1',
  pushEnabled: true,
  locale: 'en-US',
  timezone: 'Europe/Istanbul',
  allowedTopics: ['SYSTEM', 'TRADE', 'SIGNAL'],
};

let r: ReactTestRenderer.ReactTestRenderer;
const kur = async (el: React.ReactElement) => {
  await act(async () => {
    r = ReactTestRenderer.create(el);
  });
  await act(async () => undefined);
};
const hepsi = (id: string) => r.root.findAll(n => n.props.testID === id);
/** testID'yi taşıyan ilk düğüm; `ozellik` verilirse o prop'u taşıyan (sarmalayıcı bileşen de testID alır). */
const bul = (id: string, ozellik?: string): ReactTestInstance => {
  // Prop istenmiyorsa YEREL düğüm (View/Text): sarmalayıcının testID'si görünürlük ve metin ölçümünü bozmasın.
  const l = hepsi(id).filter(n => (ozellik ? ozellik in n.props : typeof n.type === 'string'));
  if (!l.length) throw new Error(`testID yok: ${id}${ozellik ? ` (${ozellik})` : ''}`);
  return l[0];
};
const sw = (id: string) => bul(id, 'onValueChange');
const tus = (id: string) => bul(id, 'onPress');
const var_ = (id: string) => hepsi(id).some(n => typeof n.type === 'string');
const metin = (n: ReactTestInstance | string): string =>
  typeof n === 'string' ? n : n.children.map(c => metin(c as ReactTestInstance | string)).join('');
const bas = async (id: string) => act(async () => tus(id).props.onPress());
const anahtar = async (id: string, v: boolean) => act(async () => sw(id).props.onValueChange(v));

beforeEach(() => {
  jest.clearAllMocks();
  mockAuth.currentUser = null;
  s.rizaOku.mockResolvedValue(RIZA_YOK);
  s.tercihleriOku.mockResolvedValue(TERCIH);
  s.tercihleriYaz.mockImplementation(async g => ({ userId: 'u1', timezone: TERCIH.timezone, ...g }));
  iz.izinDurumu.mockResolvedValue('izinli');
});
afterEach(async () => {
  await act(async () => r?.unmount());
  jest.useRealTimers();
});

describe('NOTIFICATIONS (iOS NotificationsSettingsView)', () => {
  it('sunucu tercihi çizilir; konu dokunuşu 1,2 sn sonra kaydedilir, SIGNAL korunur, "Saved" yalnız başarıda', async () => {
    jest.useFakeTimers();
    await kur(<BildirimAyarlari />);
    expect(sw('ayar-bildirim-push').props.value).toBe(true);
    expect(sw('ayar-bildirim-konu-SYSTEM').props.value).toBe(true);
    expect(sw('ayar-bildirim-konu-MARKETPLACE').props.value).toBe(false);
    await anahtar('ayar-bildirim-konu-MARKETPLACE', true);
    await act(async () => jest.advanceTimersByTime(1199));
    expect(s.tercihleriYaz).not.toHaveBeenCalled();
    await act(async () => jest.advanceTimersByTime(1));
    expect(s.tercihleriYaz).toHaveBeenCalledTimes(1);
    const g = s.tercihleriYaz.mock.calls[0][0];
    // IOS-SIGNAL (97acf88a): sunucu listesi AYNEN (sıra + yazım) + açılan konu sona.
    expect(g.allowedTopics).toEqual(['SYSTEM', 'TRADE', 'SIGNAL', 'MARKETPLACE']);
    expect(g.pushEnabled).toBe(true);
    expect(g.locale).toBe('en-US');
    expect(g.timezone).toMatch(/^[A-Za-z_]+\/[A-Za-z_]+/);
    expect(var_('ayar-kayit-teyidi')).toBe(true);
    await act(async () => jest.advanceTimersByTime(2000));
    expect(var_('ayar-kayit-teyidi')).toBe(false);
  });

  // Blok 123 — 22 sa streak hatırlatıcısı gerçek anahtar (iOS `lfaStreakRemindersEnabled`).
  describe('Streak hatırlatıcı anahtarı', () => {
    const n = notifee as unknown as Record<string, jest.Mock>;
    const SA = 3600 * 1000;
    beforeEach(async () => {
      await AsyncStorage.clear();
    });
    it('kilitsiz, NOT AVAILABLE yok; kayıt yoksa iOS varsayılanı AÇIK; ekran açılışı izin İSTEMEZ', async () => {
      iz.izinDurumu.mockResolvedValue('sorulmadi');
      await kur(<BildirimAyarlari />);
      expect(sw('ayar-bildirim-streak').props.disabled).toBeFalsy();
      expect(sw('ayar-bildirim-streak').props.value).toBe(true);
      expect(hepsi('ayar-bildirim-streak-durum')).toHaveLength(0);
      expect(iz.izinIste).not.toHaveBeenCalled();
    });
    it('kapatınca kayıt "false" + iki slot iptal; Daily Return’e dokunmaz; izin sorulmaz', async () => {
      await kur(<BildirimAyarlari />);
      await anahtar('ayar-bildirim-streak', false);
      expect(await AsyncStorage.getItem('lfaStreakRemindersEnabled')).toBe('false');
      expect(n.cancelTriggerNotifications).toHaveBeenCalledWith(['lfa.streak.reminder', 'lfa.streak.reminder.d3']);
      expect(n.cancelTriggerNotification).not.toHaveBeenCalledWith('dailyreturn.reset.reminder');
      expect(iz.izinIste).not.toHaveBeenCalled();
      expect(sw('ayar-bildirim-streak').props.value).toBe(false);
    });
    it('açınca: izin sorulmadıysa ŞİMDİ istenir (Daily Return ile AYNI yol) → izinliyse son zincirden KALAN süreyle kurar', async () => {
      await AsyncStorage.setItem('lfaStreakRemindersEnabled', 'false');
      await AsyncStorage.multiSet([['lfaLastChainTs', String((Date.now() - 2 * SA) / 1000)], ['lfaLastChainStreak', '3']]);
      iz.izinDurumu.mockResolvedValue('sorulmadi');
      iz.izinIste.mockResolvedValue('izinli');
      await kur(<BildirimAyarlari />);
      expect(sw('ayar-bildirim-streak').props.value).toBe(false);
      // Anahtar anında "sorulmadı" → istek → izin geldi; zamanlayıcının okuması artık "izinli".
      iz.izinDurumu.mockResolvedValueOnce('sorulmadi').mockResolvedValue('izinli');
      await anahtar('ayar-bildirim-streak', true);
      expect(iz.izinIste).toHaveBeenCalledTimes(1);
      expect(await AsyncStorage.getItem('lfaStreakRemindersEnabled')).toBe('true');
      const kurulan = n.createTriggerNotification.mock.calls.find(c => c[0].id === 'lfa.streak.reminder');
      expect(kurulan).toBeDefined();
      const kalan = kurulan![1].timestamp - Date.now();
      expect(kalan).toBeGreaterThan(20 * SA - 60_000);
      expect(kalan).toBeLessThanOrEqual(20 * SA);
    });
    it('açınca: son zincir yoksa izin akışı yine aynı, kurulum yok', async () => {
      await AsyncStorage.setItem('lfaStreakRemindersEnabled', 'false');
      await kur(<BildirimAyarlari />);
      await anahtar('ayar-bildirim-streak', true);
      expect(n.createTriggerNotification).not.toHaveBeenCalled();
    });
    it('açınca: reddedildiyse sistem Ayarları kartı (ana anahtar ve Daily Return ile aynı kart); kurulum yok', async () => {
      await AsyncStorage.setItem('lfaStreakRemindersEnabled', 'false');
      await AsyncStorage.multiSet([['lfaLastChainTs', String((Date.now() - 2 * SA) / 1000)], ['lfaLastChainStreak', '3']]);
      iz.izinDurumu.mockResolvedValue('reddedildi');
      await kur(<BildirimAyarlari />);
      await anahtar('ayar-bildirim-streak', true);
      expect(iz.izinIste).not.toHaveBeenCalled();
      expect(var_('ayar-bildirim-kapali')).toBe(true);
      expect(n.createTriggerNotification).not.toHaveBeenCalled();
    });
    it('KARAR 86: Android API 32, kayıt yok → KAPALI; API 33 → AÇIK', async () => {
      const ilkOS = Platform.OS;
      const ilkSurum = Platform.Version;
      const surum = (os: string, v: number) => {
        Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
        Object.defineProperty(Platform, 'Version', { get: () => v, configurable: true });
      };
      try {
        surum('android', 32);
        await kur(<BildirimAyarlari />);
        expect(sw('ayar-bildirim-streak').props.value).toBe(false);
        expect(await AsyncStorage.getItem('lfaStreakRemindersEnabled')).toBeNull();
        await act(async () => r?.unmount());
        surum('android', 33);
        await kur(<BildirimAyarlari />);
        expect(sw('ayar-bildirim-streak').props.value).toBe(true);
      } finally {
        surum(ilkOS, ilkSurum as number);
      }
    });
  });

  // Blok 121 — Daily Return hatırlatıcı gerçek anahtar (iOS `dailyReturnRemindersEnabled`).
  describe('Daily Return hatırlatıcı anahtarı', () => {
    const n = notifee as unknown as Record<string, jest.Mock>;
    beforeEach(async () => {
      await AsyncStorage.clear();
    });
    it('kilitsiz; kayıt yoksa iOS varsayılanı AÇIK; ekran açılışı izin İSTEMEZ', async () => {
      iz.izinDurumu.mockResolvedValue('sorulmadi');
      await kur(<BildirimAyarlari />);
      expect(sw('ayar-bildirim-gunluk').props.disabled).toBeFalsy();
      expect(sw('ayar-bildirim-gunluk').props.value).toBe(true);
      expect(hepsi('ayar-bildirim-gunluk-durum')).toHaveLength(0);
      expect(iz.izinIste).not.toHaveBeenCalled();
    });
    it('kapatınca kayıt "false" + bekleyen iptal; izin sorulmaz', async () => {
      await kur(<BildirimAyarlari />);
      await anahtar('ayar-bildirim-gunluk', false);
      expect(await AsyncStorage.getItem('dailyReturnRemindersEnabled')).toBe('false');
      expect(n.cancelTriggerNotification).toHaveBeenCalledWith('dailyreturn.reset.reminder');
      expect(iz.izinIste).not.toHaveBeenCalled();
      expect(sw('ayar-bildirim-gunluk').props.value).toBe(false);
    });
    it('açınca: izin sorulmadıysa ŞİMDİ istenir (oyuncunun dokunuşu) → izinliyse yeniden planlar', async () => {
      await AsyncStorage.setItem('dailyReturnRemindersEnabled', 'false');
      iz.izinDurumu.mockResolvedValue('sorulmadi');
      iz.izinIste.mockResolvedValue('izinli');
      const yeniden = jest.spyOn(useGunlukDonus.getState(), 'hatirlaticiYenidenPlanla');
      await kur(<BildirimAyarlari />);
      expect(sw('ayar-bildirim-gunluk').props.value).toBe(false);
      await anahtar('ayar-bildirim-gunluk', true);
      expect(iz.izinIste).toHaveBeenCalledTimes(1);
      expect(yeniden).toHaveBeenCalledTimes(1);
      expect(await AsyncStorage.getItem('dailyReturnRemindersEnabled')).toBe('true');
    });
    it('açınca: izin zaten varsa istenmez, yeniden planlar', async () => {
      await AsyncStorage.setItem('dailyReturnRemindersEnabled', 'false');
      const yeniden = jest.spyOn(useGunlukDonus.getState(), 'hatirlaticiYenidenPlanla');
      await kur(<BildirimAyarlari />);
      await anahtar('ayar-bildirim-gunluk', true);
      expect(iz.izinIste).not.toHaveBeenCalled();
      expect(yeniden).toHaveBeenCalledTimes(1);
    });
    // KARAR 86 (Blok 123): Android ≤ 12'de izin kurulumla gelir → varsayılan KAPALI.
    describe('KARAR 86', () => {
      const ilkOS = Platform.OS;
      const ilkSurum = Platform.Version;
      const surum = (os: string, v: number) => {
        Object.defineProperty(Platform, 'OS', { get: () => os, configurable: true });
        Object.defineProperty(Platform, 'Version', { get: () => v, configurable: true });
      };
      afterEach(() => surum(ilkOS, ilkSurum as number));
      it('API 32, kayıt yok → anahtar KAPALI (ilk çizimden), izin sorulmaz, kayıt yazılmaz', async () => {
        surum('android', 32);
        await kur(<BildirimAyarlari />);
        expect(sw('ayar-bildirim-gunluk').props.value).toBe(false);
        expect(iz.izinIste).not.toHaveBeenCalled();
        expect(await AsyncStorage.getItem('dailyReturnRemindersEnabled')).toBeNull();
      });
      it('API 32, oyuncu açar → kayıt "true" + yeniden planlar', async () => {
        surum('android', 32);
        const yeniden = jest.spyOn(useGunlukDonus.getState(), 'hatirlaticiYenidenPlanla');
        await kur(<BildirimAyarlari />);
        await anahtar('ayar-bildirim-gunluk', true);
        expect(await AsyncStorage.getItem('dailyReturnRemindersEnabled')).toBe('true');
        expect(yeniden).toHaveBeenCalledTimes(1);
      });
      it('API 33, kayıt yok → iOS varsayılanı AÇIK', async () => {
        surum('android', 33);
        await kur(<BildirimAyarlari />);
        expect(sw('ayar-bildirim-gunluk').props.value).toBe(true);
      });
    });
    it('açınca: reddedildiyse sistem Ayarları kartı; planlama yok', async () => {
      await AsyncStorage.setItem('dailyReturnRemindersEnabled', 'false');
      iz.izinDurumu.mockResolvedValue('reddedildi');
      const yeniden = jest.spyOn(useGunlukDonus.getState(), 'hatirlaticiYenidenPlanla');
      await kur(<BildirimAyarlari />);
      await anahtar('ayar-bildirim-gunluk', true);
      expect(iz.izinIste).not.toHaveBeenCalled();
      expect(var_('ayar-bildirim-kapali')).toBe(true);
      expect(yeniden).not.toHaveBeenCalled();
    });
  });

  it('ana anahtar kapalıyken konular kilitli', async () => {
    s.tercihleriOku.mockResolvedValue({ ...TERCIH, pushEnabled: false });
    await kur(<BildirimAyarlari />);
    expect(sw('ayar-bildirim-konu-SYSTEM').props.disabled).toBe(true);
  });

  it('izin hiç sorulmamış: önce primer; anahtar kapalı kalır; "Ask Android now" → izin → açılır ve kaydedilir', async () => {
    s.tercihleriOku.mockResolvedValue({ ...TERCIH, pushEnabled: false });
    iz.izinDurumu.mockResolvedValue('sorulmadi');
    await kur(<BildirimAyarlari />);
    expect(var_('ayar-bildirim-primer')).toBe(false);
    await anahtar('ayar-bildirim-push', true);
    expect(var_('ayar-bildirim-primer')).toBe(true);
    expect(sw('ayar-bildirim-push').props.value).toBe(false);
    expect(iz.izinIste).not.toHaveBeenCalled(); // okuma ile isteme ayrı
    expect(pushCihaziniKaydet).not.toHaveBeenCalled();
    jest.useFakeTimers();
    await bas('ayar-bildirim-primer-sor');
    expect(iz.izinIste).toHaveBeenCalledTimes(1);
    expect(pushCihaziniKaydet).toHaveBeenCalledTimes(1); // izin geldi → cihaz kaydı (iOS registerCurrentDevice)
    expect(sw('ayar-bildirim-push').props.value).toBe(true);
    await act(async () => jest.advanceTimersByTime(1200));
    expect(s.tercihleriYaz.mock.calls[0][0].pushEnabled).toBe(true);
  });

  it('"Not now" primer’ı kapatır, hiçbir şey istenmez', async () => {
    iz.izinDurumu.mockResolvedValue('sorulmadi');
    s.tercihleriOku.mockResolvedValue({ ...TERCIH, pushEnabled: false });
    await kur(<BildirimAyarlari />);
    await anahtar('ayar-bildirim-push', true);
    await bas('ayar-bildirim-primer-simdi-degil');
    expect(var_('ayar-bildirim-primer')).toBe(false);
    expect(iz.izinIste).not.toHaveBeenCalled();
    expect(pushCihaziniKaydet).not.toHaveBeenCalled();
  });

  it('izin reddedilmiş: sistem Ayarları kartı (primer değil); anahtar kapalı', async () => {
    iz.izinDurumu.mockResolvedValue('reddedildi');
    s.tercihleriOku.mockResolvedValue({ ...TERCIH, pushEnabled: false });
    await kur(<BildirimAyarlari />);
    await anahtar('ayar-bildirim-push', true);
    expect(var_('ayar-bildirim-primer')).toBe(false);
    expect(var_('ayar-bildirim-kapali')).toBe(true);
    expect(sw('ayar-bildirim-push').props.value).toBe(false);
    await bas('ayar-bildirim-kapali-ayarlar');
    expect(iz.sistemAyarlariniAc).toHaveBeenCalled();
  });

  it('MARKETING rıza kapısı: açmak kartı açar, kayıt yazılmadan anahtar AÇILMAZ; onay → rıza POST → açık', async () => {
    jest.useFakeTimers();
    await kur(<BildirimAyarlari />);
    await anahtar('ayar-bildirim-konu-MARKETING', true);
    expect(var_('ayar-riza-karti')).toBe(true);
    expect(sw('ayar-bildirim-konu-MARKETING').props.value).toBe(false);
    // kapatmak rıza DEĞİL
    await bas('ayar-riza-kapat');
    expect(s.rizaVer).not.toHaveBeenCalled();
    await anahtar('ayar-bildirim-konu-MARKETING', true);
    s.rizaVer.mockResolvedValue(RIZA_VAR);
    await bas('ayar-riza-onayla');
    expect(s.rizaVer).toHaveBeenCalledTimes(1);
    expect(sw('ayar-bildirim-konu-MARKETING').props.value).toBe(true);
    await act(async () => jest.advanceTimersByTime(1200));
    expect(s.tercihleriYaz.mock.calls[0][0].allowedTopics).toContain('MARKETING');
  });

  it('MARKETING tercihte açık ama rıza yoksa anahtar KAPALI görünür; kapatmak reddi anında yollar', async () => {
    s.tercihleriOku.mockResolvedValue({ ...TERCIH, allowedTopics: ['MARKETING'] });
    await kur(<BildirimAyarlari />);
    expect(sw('ayar-bildirim-konu-MARKETING').props.value).toBe(false);
    s.rizaGeriAl.mockResolvedValue(RIZA_YOK);
    await anahtar('ayar-bildirim-konu-MARKETING', false);
    expect(s.rizaGeriAl).toHaveBeenCalledTimes(1);
  });

  it('okuma düşerse SESLİ hata + ana anahtar kilitli (oynayan anahtar kaydedilemezdi)', async () => {
    s.tercihleriOku.mockRejectedValue({ key: 'errors.network', message: 'Network down' });
    await kur(<BildirimAyarlari />);
    const h = metin(bul('ayar-bildirim-hata'));
    expect(h).toContain(en['notif.prefs.loadFailTitle']);
    expect(h).toContain('Network down');
    expect(sw('ayar-bildirim-push').props.disabled).toBe(true);
  });

  it('yazma düşerse hata + sunucu gerçeği yeniden yüklenir', async () => {
    jest.useFakeTimers();
    await kur(<BildirimAyarlari />);
    s.tercihleriYaz.mockRejectedValueOnce({ message: 'boom' });
    await anahtar('ayar-bildirim-konu-SOCIAL', true);
    await act(async () => jest.advanceTimersByTime(1200));
    expect(metin(bul('ayar-bildirim-hata'))).toContain(en['notif.prefs.saveFailTitle']);
    expect(s.tercihleriOku).toHaveBeenCalledTimes(2);
    expect(sw('ayar-bildirim-konu-SOCIAL').props.value).toBe(false); // sunucu neyse o
  });

  it('çıkışta yedek kayıt: değişmiş ve henüz yazılmamış tercih gider; değişmemişse istek yok', async () => {
    jest.useFakeTimers();
    await kur(<BildirimAyarlari />);
    await act(async () => r.unmount());
    expect(s.tercihleriYaz).not.toHaveBeenCalled();
    await kur(<BildirimAyarlari />);
    await anahtar('ayar-bildirim-konu-SOCIAL', true);
    await act(async () => r.unmount());
    expect(s.tercihleriYaz).toHaveBeenCalledTimes(1);
    expect(s.tercihleriYaz.mock.calls[0][0].allowedTopics).toContain('SOCIAL');
  });
});

describe('GRAPHICS (iOS GraphicsSettingsView)', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    useEfektAyarlari.setState({ ...VARSAYILAN, yuklendi: false });
    __tuketicileriSifirla();
  });

  it('tüketicisi olmayan her kontrol kilitli + NOT AVAILABLE; yenileme tavanı UNMEASURED; panel pikseli ölçülür', async () => {
    await kur(<GrafikAyarlari />);
    expect(metin(bul('ayar-grafik-hz'))).toBe('UNMEASURED');
    expect(metin(bul('ayar-grafik-panel'))).toMatch(/^\d+ × \d+ px · @[\d.]+x$/);
    for (const k of ['pops', 'flashes', 'screenShake', 'glow', 'slash', 'ambient', 'celebrations', 'motion']) {
      expect(sw(`ayar-grafik-fx-${k}`).props.disabled).toBe(true);
      expect(metin(bul(`ayar-grafik-fx-${k}-durum`))).toBe('NOT AVAILABLE');
    }
    expect(sw('ayar-grafik-sayac').props.disabled).toBe(true);
    expect(tus('ayar-grafik-fps-60').props.disabled).toBe(true);
    expect(tus('ayar-grafik-onayar-ultra').props.disabled).toBe(true);
    expect(metin(bul('ayar-grafik-onayar-durum'))).toBe('NOT AVAILABLE');
    // seçili ön ayarın dökümü yine okunur (bilgi gizlenmez)
    expect(var_('ayar-grafik-dokum-max')).toBe(true);
  });

  it('tüketici kaydolunca kontrol açılır; bireysel sapma CUSTOM şeridini getirir, son dökümü açık tutar', async () => {
    efektTuketicisiKaydet('glow');
    efektTuketicisiKaydet('intensity');
    await kur(<GrafikAyarlari />);
    expect(sw('ayar-grafik-fx-glow').props.disabled).toBe(false);
    expect(tus('ayar-grafik-onayar-ultra').props.disabled).toBe(false);
    await bas('ayar-grafik-onayar-ultra');
    expect(useEfektAyarlari.getState().quality).toBe('ultra');
    expect(metin(bul('ayar-grafik-siddet'))).toBe('130%');
    await anahtar('ayar-grafik-fx-glow', false);
    expect(useEfektAyarlari.getState().quality).toBe('custom');
    expect(var_('ayar-grafik-ozel')).toBe(true);
    expect(var_('ayar-grafik-dokum-ultra')).toBe(true); // layout sabitliği
    await bas('ayar-grafik-siddet-arti'); // 1.30 tavan: değişmez
    expect(useEfektAyarlari.getState().intensity).toBe(1.3);
    await bas('ayar-grafik-siddet-eksi');
    expect(useEfektAyarlari.getState().intensity).toBe(1.25);
  });
});

describe('PASSWORD (iOS UpdatePasswordView)', () => {
  const yaz = async (id: string, v: string) => act(async () => bul(id, 'onChangeText').props.onChangeText(v));

  it('düğme min 8 + eşleşme olana kadar kapalı; uyuşmazlık satırı görünür', async () => {
    await kur(<SifreGuncelle />);
    const gorunurluk = () => StyleSheet.flatten(bul('ayar-sifre-uyusmazlik').props.style).opacity ?? 1;
    expect(gorunurluk()).toBe(0); // tekrar boşken uyuşmazlık yok
    expect(tus('ayar-sifre-degistir').props.disabled).toBe(true);
    await yaz('ayar-sifre-mevcut', 'eski-sifre');
    await yaz('ayar-sifre-yeni', 'yenisifre1');
    await yaz('ayar-sifre-tekrar', 'yenisifre2');
    expect(tus('ayar-sifre-degistir').props.disabled).toBe(true);
    expect(gorunurluk()).toBe(1);
    await yaz('ayar-sifre-tekrar', 'yenisifre1');
    expect(tus('ayar-sifre-degistir').props.disabled).toBe(false);
  });

  it('başarı: yeniden doğrulama + güncelleme, başarı kartı → geri', async () => {
    mockAuth.currentUser = { uid: 'u1', email: 'oyuncu@ornek.test' };
    await kur(<SifreGuncelle />);
    await yaz('ayar-sifre-mevcut', 'eski-sifre');
    await yaz('ayar-sifre-yeni', 'yenisifre1');
    await yaz('ayar-sifre-tekrar', 'yenisifre1');
    await bas('ayar-sifre-degistir');
    expect(fa.EmailAuthProvider.credential).toHaveBeenCalledWith('oyuncu@ornek.test', 'eski-sifre');
    expect(fa.reauthenticateWithCredential).toHaveBeenCalled();
    expect(fa.updatePassword).toHaveBeenCalledWith(mockAuth.currentUser, 'yenisifre1');
    expect(var_('ayar-sifre-basari')).toBe(true);
    await bas('ayar-sifre-basari-tamam');
    expect(mockGeri).toHaveBeenCalled();
  });

  it('hata EKRANDAN ATMAZ: yalnız mevcut şifre temizlenir; sıfırlama e-postası adresi gösterir', async () => {
    mockAuth.currentUser = { uid: 'u1', email: 'oyuncu@ornek.test' };
    fa.reauthenticateWithCredential.mockRejectedValueOnce({ code: 'auth/wrong-password', message: 'wrong' });
    await kur(<SifreGuncelle />);
    await yaz('ayar-sifre-mevcut', 'yanlis');
    await yaz('ayar-sifre-yeni', 'yenisifre1');
    await yaz('ayar-sifre-tekrar', 'yenisifre1');
    await bas('ayar-sifre-degistir');
    expect(var_('ayar-sifre-hata')).toBe(true);
    expect(fa.updatePassword).not.toHaveBeenCalled();
    await bas('ayar-sifre-hata-tamam');
    expect(mockGeri).not.toHaveBeenCalled();
    expect(bul('ayar-sifre-mevcut', 'onChangeText').props.value).toBe('');
    expect(bul('ayar-sifre-yeni', 'onChangeText').props.value).toBe('yenisifre1');
    await yaz('ayar-sifre-mevcut', 'yanlis');
    fa.reauthenticateWithCredential.mockRejectedValueOnce({ code: 'auth/wrong-password' });
    await bas('ayar-sifre-degistir');
    await bas('ayar-sifre-hata-eposta');
    expect(fa.sendPasswordResetEmail).toHaveBeenCalledWith(mockAuth, 'oyuncu@ornek.test');
    expect(metin(bul('ayar-sifre-gitti'))).toContain('oyuncu@ornek.test');
  });

  it('e-postasız hesap: sıfırlama gitmedi kartı (uydurma adres yok)', async () => {
    mockAuth.currentUser = { uid: 'u1', email: null };
    fa.reauthenticateWithCredential.mockRejectedValueOnce({ code: 'auth/wrong-password' });
    await kur(<SifreGuncelle />);
    await yaz('ayar-sifre-mevcut', 'x');
    await yaz('ayar-sifre-yeni', 'yenisifre1');
    await yaz('ayar-sifre-tekrar', 'yenisifre1');
    await bas('ayar-sifre-degistir');
    await bas('ayar-sifre-hata-eposta');
    expect(fa.sendPasswordResetEmail).not.toHaveBeenCalled();
    expect(var_('ayar-sifre-gitmedi')).toBe(true);
  });
});

describe('STATS (iOS UserStats)', () => {
  it('oturum yoksa istek atılmaz, iOS cümlesi', async () => {
    await kur(<Istatistik />);
    expect(s.istatistikOku).not.toHaveBeenCalled();
    expect(metin(bul('ayar-istatistik-hata'))).toBe('User not logged in');
  });

  it('kariyer: sırasız UNSEALED, skorsuz UNMARKED; dönem boşsa "No records yet"; mühür bekliyor', async () => {
    mockAuth.currentUser = { uid: 'u9', email: null };
    s.istatistikOku.mockResolvedValue({
      daily: { periodType: 'DAILY', bestRanks: [] },
      weekly: { periodType: 'WEEKLY', bestRanks: [{ periodStart: '2026-09-21T00:00:00.000Z', rank: 2, score: '1999999' }] },
      monthly: { periodType: 'MONTHLY', bestRanks: [{ periodStart: '2026-09-01T00:00:00.000Z', rank: 5, score: '0' }] },
      allTime: { periodType: 'ALL_TIME', rank: null, score: null },
      sealed: [{ periodType: 'WEEKLY', periodStart: '2026-09-14T00:00:00.000Z', rank: 3, score: '1200', sealedAt: null }],
    });
    await kur(<Istatistik />);
    expect(s.istatistikOku).toHaveBeenCalledWith('u9', 'lfa');
    expect(metin(bul('ayar-istatistik-sira'))).toBe('UNSEALED');
    expect(metin(bul('ayar-istatistik-skor'))).toBe('UNMARKED');
    expect(metin(bul('ayar-istatistik-gunluk-bos'))).toBe('No records yet');
    const haftalik = metin(bul('ayar-istatistik-haftalik'));
    expect(haftalik).toContain('#2');
    expect(haftalik).toContain('1.9M'); // floor, "2M" değil
    expect(metin(bul('ayar-istatistik-aylik'))).toContain('UNMARKED'); // geçmiş dönem "0" basmaz
    const muhur = metin(bul('ayar-istatistik-muhurler'));
    expect(muhur).toMatch(/#3/);
    expect(muhur).toContain(en['stats.sealed.pending']); // mühür anı yok → tarih uydurulmaz
  });

  it('TR: haftalık en iyi skor TR ayraç ve harfle (KARAR 52 i, R-K6b)', async () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    i18n.language = 'tr';
    try {
      mockAuth.currentUser = { uid: 'u9', email: null };
      s.istatistikOku.mockResolvedValue({
        daily: { periodType: 'DAILY', bestRanks: [] },
        weekly: { periodType: 'WEEKLY', bestRanks: [{ periodStart: '2026-09-21T00:00:00.000Z', rank: 2, score: '1999999' }] },
        monthly: { periodType: 'MONTHLY', bestRanks: [] },
        allTime: { periodType: 'ALL_TIME', rank: 4, score: '2500' },
        sealed: [],
      });
      await kur(<Istatistik />);
      expect(metin(bul('ayar-istatistik-haftalik'))).toContain('1,9\u00A0Mn');
      expect(metin(bul('ayar-istatistik-skor'))).toBe('2,5\u00A0B');
    } finally {
      i18n.language = 'en';
    }
  });

  it('servis hatası satırda (sessiz boşluk yok)', async () => {
    mockAuth.currentUser = { uid: 'u9', email: null };
    s.istatistikOku.mockRejectedValue({ message: 'Invalid leaderboard title' });
    await kur(<Istatistik />);
    expect(metin(bul('ayar-istatistik-hata'))).toBe('Invalid leaderboard title');
  });
});
