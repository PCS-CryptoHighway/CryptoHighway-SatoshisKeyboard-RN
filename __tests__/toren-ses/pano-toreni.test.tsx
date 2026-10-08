/**
 * Pano-temizlendi töreni (iOS e1f33f22 `QuestHomeViewModel.maybeCelebrateBoardCleared`)
 * + tek küresel tören host'u (`AchievementCelebrationHost` aynası, `SkTorenHost`).
 * Sahte olan YALNIZ ağ katmanı (`apiClient`) ve yan kanallar (notice sheet, sorgu önbelleği).
 * Tetik yalnız sunucu cevabından: claim `claimed:true` + son okunan `home.quests`.
 */
import React from 'react';

type Yanit = { data?: unknown; error?: { status?: number; message: string; code?: string } };
const mockYanitlar: Record<string, Yanit> = {};
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: {
    get: (yol: string) => Promise.resolve(mockYanitlar[`GET ${yol}`] ?? { error: { status: 404, message: 'yok' } }),
    post: (yol: string) => Promise.resolve(mockYanitlar[`POST ${yol}`] ?? { error: { status: 404, message: 'yok' } }),
  },
}));
jest.mock('../../src/store/sheetStore', () => ({ SheetAPI: { open: jest.fn() } }));
jest.mock('../../src/providers/QueryProvider', () => ({ queryClient: { invalidateQueries: jest.fn() } }));

import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import { useQuestDurumu, panoTemizlendiMi, panoGunu } from '../../src/store/questStore';
import { useTorenKuyrugu } from '../../src/sk/ekranlar/ilerleme/durum';
import { useAuthStore } from '../../src/store/authStore';
import { SkTorenHost } from '../../src/sk/toren/SkTorenHost';
import { eylemGunlugu } from '../../src/sk/fx/fx';
import { useGeriBildirimAyari } from '../../src/sk/fx/ayar';

const tetik = ReactNativeHapticFeedback.trigger as jest.Mock;

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const G = (code: string, o: Record<string, unknown> = {}) => ({
  code, title: code, metric: 'TRADE_COMPLETE', target: 1, progress: 1, completed: true, claimed: false, rewardGold: 10, rewardItems: [], ...o,
});
const EV = (quests: unknown[], o: Record<string, unknown> = {}) => ({
  data: { available: true, serverNow: '2026-10-08T10:00:00.000Z', dayKey: '2026-10-08', quests, ...o },
});

beforeEach(async () => {
  jest.useFakeTimers();
  for (const k of Object.keys(mockYanitlar)) delete mockYanitlar[k];
  await AsyncStorage.clear();
  tetik.mockClear();
  eylemGunlugu.length = 0;
  useGeriBildirimAyari.setState({ ses: true, his: true });
  useTorenKuyrugu.setState({ kuyruk: [], kureselHost: 0 });
  useAuthStore.setState({ user: { uid: 'u1' } as never });
  useQuestDurumu.setState({ home: undefined, claimingCode: undefined, justClaimedCode: undefined, hesapBaglaAcik: false, sonOkuma: undefined });
});
afterEach(async () => {
  jest.useRealTimers();
  await i18next.changeLanguage('en');
});

const akit = async (n = 6) => {
  for (let i = 0; i < n; i++) await act(async () => { await Promise.resolve(); });
};
/** Son okunan pano + claim cevabı → claim; 1699 ms'de tören yok, 1700'de var. */
const topla = async (quests: unknown[], code: string, claim: Yanit = { data: { claimed: true } }) => {
  useQuestDurumu.setState({ home: EV(quests).data as never });
  mockYanitlar['POST /quests/claim'] = claim;
  mockYanitlar['GET /quests/home'] = EV(quests.map(q => ({ ...(q as object), claimed: true })));
  await act(async () => { await useQuestDurumu.getState().claim(code); });
  await akit();
};
const kuyruk = () => useTorenKuyrugu.getState().kuyruk;

describe('karar (saf)', () => {
  test('panoTemizlendiMi: bu kod dahil hepsi claimed → true; biri açık → false; boş/okunmamış → false', () => {
    expect(panoTemizlendiMi([G('A', { claimed: true }), G('B')] as never, 'B')).toBe(true);
    expect(panoTemizlendiMi([G('A'), G('B')] as never, 'B')).toBe(false);
    expect(panoTemizlendiMi([] as never, 'B')).toBe(false);
    expect(panoTemizlendiMi(undefined, 'B')).toBe(false);
  });
  test('panoGunu: sunucu dayKey, yoksa serverNow günü; ikisi de yoksa undefined (cihaz saati tahmin edilmez)', () => {
    expect(panoGunu({ available: true, serverNow: '2026-10-08T23:59:00Z', dayKey: '2026-10-09' })).toBe('2026-10-09');
    expect(panoGunu({ available: true, serverNow: '2026-10-08T23:59:00Z' })).toBe('2026-10-08');
    expect(panoGunu({ available: true, serverNow: 'bozuk' })).toBeUndefined();
  });
});

describe('tetik', () => {
  test('son görev toplanınca 1700 ms sonra pano töreni kuyruğa girer (iOS +1.7, kutlama 1,6 sn sonrası)', async () => {
    await topla([G('A', { claimed: true }), G('B')], 'B');
    await act(async () => { jest.advanceTimersByTime(1699); });
    expect(kuyruk()).toHaveLength(0);
    await act(async () => { jest.advanceTimersByTime(1); });
    expect(kuyruk()).toHaveLength(1);
    expect(kuyruk()[0]).toMatchObject({
      id: 'daily-ops-cleared-2026-10-08',
      ust: '◇  DAILY QUESTS CLEARED  ◇',
      baslik: 'Daily Quests Cleared',
      aciklama: 'Every daily quest complete. The chain holds.',
      glif: 'checkmark.seal.fill',
      renk: { hex: '35E0FF' },
      kilometreTasi: false,
    });
    expect(await AsyncStorage.getItem('hk.u1.questDailyClearedDay')).toBe('2026-10-08');
  });

  test('TR metinleri iOS birebir', async () => {
    await i18next.changeLanguage('tr');
    await topla([G('B')], 'B');
    await act(async () => { jest.advanceTimersByTime(1700); });
    expect(kuyruk()[0]).toMatchObject({
      ust: '◇  GÜNLÜK GÖREVLER TAMAM  ◇',
      baslik: 'Günlük Görevler Tamamlandı',
      aciklama: 'Bütün günlük görevler tamam. Zincir tutuyor.',
    });
  });

  test('pano bitmedi → tören yok', async () => {
    await topla([G('A'), G('B')], 'B');
    await act(async () => { jest.advanceTimersByTime(5000); });
    expect(kuyruk()).toHaveLength(0);
  });

  test('aynı gün ikinci kez yok (hesap kapsamlı işaret)', async () => {
    await AsyncStorage.setItem('hk.u1.questDailyClearedDay', '2026-10-08');
    await topla([G('B')], 'B');
    await act(async () => { jest.advanceTimersByTime(5000); });
    expect(kuyruk()).toHaveLength(0);
  });

  test('başka hesabın işareti bu hesabı susturmaz', async () => {
    await AsyncStorage.setItem('hk.u2.questDailyClearedDay', '2026-10-08');
    await topla([G('B')], 'B');
    await act(async () => { jest.advanceTimersByTime(1700); });
    expect(kuyruk()).toHaveLength(1);
  });

  test('sunucu claimed:false (zaten alınmış) → tören yok', async () => {
    await topla([G('B')], 'B', { data: { claimed: false, alreadyClaimed: true } });
    await act(async () => { jest.advanceTimersByTime(5000); });
    expect(kuyruk()).toHaveLength(0);
  });

  test('claim hatası → tören yok; hata sesi + uyarı haptiği (iOS .error + .warning)', async () => {
    await topla([G('B')], 'B', { error: { status: 500, message: 'x' } });
    await act(async () => { jest.advanceTimersByTime(5000); });
    expect(kuyruk()).toHaveLength(0);
    expect(eylemGunlugu).toEqual([{ aile: 'eylem', ses: 'error' }]);
    expect(tetik.mock.calls.map(c => c[0])).toEqual(['notificationWarning']);
  });

  test('başarı sesi + haptiği (iOS playEnhanced(.success, haptic: .successPop))', async () => {
    await topla([G('A'), G('B')], 'B');
    expect(eylemGunlugu).toEqual([{ aile: 'sistem', ses: 'success' }]);
    expect(tetik.mock.calls.map(c => c[0])).toEqual(['notificationSuccess']);
  });

  test('oturum yok (uid yok) → tören yok', async () => {
    useAuthStore.setState({ user: null });
    await topla([G('B')], 'B');
    await act(async () => { jest.advanceTimersByTime(5000); });
    expect(kuyruk()).toHaveLength(0);
  });

  test('sunucu günü okunamıyorsa tören yok (cihaz saati uydurulmaz)', async () => {
    useQuestDurumu.setState({ home: { available: true, serverNow: 'bozuk', quests: [G('B')] } as never });
    mockYanitlar['POST /quests/claim'] = { data: { claimed: true } };
    await act(async () => { await useQuestDurumu.getState().claim('B'); });
    await akit();
    await act(async () => { jest.advanceTimersByTime(5000); });
    expect(kuyruk()).toHaveLength(0);
  });
});

describe('küresel host', () => {
  const kur = async () => {
    let a!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { a = ReactTestRenderer.create(<SkTorenHost />); });
    await akit();
    return a;
  };
  const say = (a: ReactTestRenderer.ReactTestRenderer) =>
    a.root.findAll(n => n.props.testID === 'ilerleme-toren-baslik' && typeof n.type === 'string').length;

  test('takılınca kendini kaydeder, sökülünce düşer; ayar anahtarlarını okur', async () => {
    await AsyncStorage.setItem('sfxEnabled', 'false');
    const a = await kur();
    expect(useTorenKuyrugu.getState().kureselHost).toBe(1);
    expect(useGeriBildirimAyari.getState().ses).toBe(false);
    act(() => a.unmount());
    expect(useTorenKuyrugu.getState().kureselHost).toBe(0);
  });

  test('pano töreni hangi ekranda olursa olsun çizilir; normal tören: rare + success haptiği, 3,5 sn', async () => {
    const a = await kur();
    await topla([G('B')], 'B');
    tetik.mockClear();
    eylemGunlugu.length = 0;
    await act(async () => { jest.advanceTimersByTime(1700); });
    expect(say(a)).toBeGreaterThan(0);
    expect(eylemGunlugu).toEqual([{ aile: 'sistem', ses: 'rare' }]);
    expect(tetik.mock.calls.map(c => c[0])).toEqual(['notificationSuccess']);
    await act(async () => { jest.advanceTimersByTime(3500); });
    expect(say(a)).toBe(0);
    act(() => a.unmount());
  });

  test('kilometre taşı: rare + heavy, 350 ms sonra win (iOS TROPHY SLAM sesi)', async () => {
    const a = await kur();
    await act(async () => {
      useTorenKuyrugu.getState().ekle({ id: 'tas-1', ust: 'U', baslik: 'B', aciklama: 'A', kilometreTasi: true, renk: { rol: 'vurgu' } });
    });
    expect(eylemGunlugu).toEqual([{ aile: 'sistem', ses: 'rare' }]);
    expect(tetik.mock.calls.map(c => c[0])).toEqual(['impactHeavy']);
    await act(async () => { jest.advanceTimersByTime(349); });
    expect(eylemGunlugu).toHaveLength(1);
    await act(async () => { jest.advanceTimersByTime(1); });
    expect(eylemGunlugu).toEqual([{ aile: 'sistem', ses: 'rare' }, { aile: 'eylem', ses: 'win' }]);
    act(() => a.unmount());
  });

  test('iki tören üst üste: aynı anda tek tören, sıra FIFO', async () => {
    const a = await kur();
    await act(async () => {
      useTorenKuyrugu.getState().ekle({ id: 't1', ust: 'U', baslik: 'BIR', aciklama: 'A', kilometreTasi: false, renk: { rol: 'vurgu' } });
      useTorenKuyrugu.getState().ekle({ id: 't2', ust: 'U', baslik: 'IKI', aciklama: 'A', kilometreTasi: false, renk: { rol: 'vurgu' } });
    });
    const baslik = () => a.root.findAll(n => n.props.testID === 'ilerleme-toren-baslik' && typeof n.type === 'string').map(n => [n.props.children].flat().join(''))[0];
    expect(baslik()).toBe('BIR');
    await act(async () => { jest.advanceTimersByTime(3500); });
    expect(baslik()).toBe('IKI');
    act(() => a.unmount());
  });
});
