/**
 * Çekmece sunucu kapıları — iOS 9c31896f `SKCipKapisi` + `SKKapiDurumu` +
 * `SKCekmece.satirDugmesi` aynası (orkestra "ilerle", 2026-10-08).
 *
 * Kapsam: ORDERS · LIVE EVENTS · VIP · DAILY QUESTS. Ölçülen:
 *  · kapının hâli YALNIZ sunucu yanıtından (`available`); okunmamış = KAPALI
 *  · kapalı satır: soluk etiket + `rozet` rolünde CLOSED/KAPALI, `›` yok,
 *    `disabled` (iOS `.disabled(!acik)`): basış haptik/kapanış/varış DOĞURMAZ
 *  · açık satır: `›`, basınca `his('light')` + kapan + yolu yürü
 *  · çekmece açılınca dört uç okunur (iOS `.onAppear { kapilar.tazele() }`),
 *    ORDERS 45 sn freni; hata son okunanı silmez (iOS view-model'leri gibi)
 */
import React from 'react';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
jest.mock('../../src/components/Avatar', () => () => null);
jest.mock('../../src/sk/kabuk/ustBarOzeti', () => ({
  useUstBarOzeti: () => ({ avatarUrl: '', para: '-', gold: '-', h2o: '-', seri: 0, okunmamis: 0, bagli: false, cevrimici: 0 }),
  useUstBarTazele: () => () => undefined,
}));
const mockHis = jest.fn();
jest.mock('../../src/sk/kabuk/his', () => ({ his: (...a: unknown[]) => mockHis(...a) }));
const mockYurut = jest.fn();
jest.mock('../../src/sk/kabuk/yol', () => ({ yolYurut: (...a: unknown[]) => mockYurut(...a) }));
jest.mock('../../src/sk/kabuk/SkAltNavigator', () => ({ dunyaRotasi: (d: string) => `SkDunya_${d}` }));
const mockNav = { navigate: jest.fn() };
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => mockNav,
}));
// Sunucu: her uç için test yanıtı (yoksa ağ hatası = okunamadı).
type Yanit = { data?: unknown; error?: { message: string; status?: number } };
let mockSunucu: Record<string, Yanit> = {};
const mockGet = jest.fn(async (yol: string): Promise<Yanit> => mockSunucu[yol] ?? { data: undefined, error: { message: 'offline' } });
jest.mock('../../src/services/apiClient', () => ({
  apiClient: { get: (yol: string) => mockGet(yol), post: jest.fn(async () => ({ data: undefined, error: { message: 'x' } })) },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { SkCekmece } from '../../src/sk/kabuk/SkCekmece';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import { useQuestDurumu } from '../../src/store/questStore';
import { sezonDepolariniSifirla } from '../../src/sk/ekranlar/sezon/depo';
import { queryClient } from '../../src/providers/QueryProvider';
import { CIP_KAPISI, kapiKapali, kapilariTazele, olc, ordersKapisiniSifirla } from '../../src/sk/kabuk/kapi';
import { rdl } from '../../src/sk/kabuk/tema';

const KAPILI = ['ORDERS', 'LIVE EVENTS', 'VIP', 'DAILY QUESTS'] as const;
const UC = { ORDERS: '/orders/standings', 'LIVE EVENTS': '/events/calendar', VIP: '/vip/status', 'DAILY QUESTS': '/quests/home' } as const;
const ACIK_YANIT: Record<string, Yanit> = {
  '/orders/standings': { data: { available: true } },
  '/events/calendar': { data: { available: true, events: [] } },
  '/vip/status': { data: { available: true, tier: 0 } },
  '/quests/home': { data: { available: true, serverNow: '2026-10-08T10:00:00.000Z', quests: [] } },
};
const KAPALI_YANIT: Record<string, Yanit> = {
  '/orders/standings': { data: { available: false } },
  '/events/calendar': { data: { available: false } },
  '/vip/status': { data: { available: false } },
  '/quests/home': { data: { available: false, serverNow: '2026-10-08T10:00:00.000Z' } },
};

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const bekle = async (ms = 0) => { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); };
const kur = async () => {
  useSkDurum.setState({ cekmeceAcik: true });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<SkCekmece />); });
  await bekle();
  son = r;
  return r;
};
const satirlar = (r: ReactTestRenderer.ReactTestRenderer, ad: string) =>
  r.root.findAll(n => n.props.testID === `sk-cekmece-${ad}` && n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function');
const yazilar = (n: ReactTestRenderer.ReactTestInstance) =>
  n.findAll(x => (x.type as unknown) === 'Text').map(x => ({
    metin: [x.props.children].flat(5).filter(c => typeof c === 'string').join(''),
    renk: [x.props.style].flat(5).reduce((a: string | undefined, s: { color?: string } | null) => (s && s.color) || a, undefined),
  }));
const rozetVar = (n: ReactTestRenderer.ReactTestInstance, metin = 'CLOSED') => yazilar(n).some(y => y.metin === metin);

beforeEach(() => {
  sezonDepolariniSifirla();
  useQuestDurumu.setState({ home: undefined, sonOkuma: undefined });
  queryClient.clear();
  ordersKapisiniSifirla();
  mockSunucu = {};
  mockGet.mockClear();
  mockHis.mockClear();
  mockYurut.mockClear();
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
  useSkDurum.setState({ cekmeceAcik: false });
});

test('kapı tablosu = iOS SKCipKapisi.kapi (bu dilimin dört yolu; dokuzun tamamı kalan-kapilar.test); kapısız hedef hiç kapalı değil', () => {
  expect(CIP_KAPISI).toMatchObject({ orders: 'orders', liveEvents: 'liveEvents', vip: 'vip', dailyQuests: 'gunlukGorevler' });
  const hepsi = olc({});
  expect(kapiKapali({ tur: 'yol', yol: 'streakHub' } as never, hepsi)).toBe(false);
  expect(kapiKapali({ tur: 'kok' } as never, hepsi)).toBe(false);
  expect(kapiKapali({ tur: 'yol', yol: 'vip' } as never, hepsi)).toBe(true);
});

test('olc: okunmamış (undefined) ve available:false KAPALI; yalnız available:true açık', () => {
  const DORT = ['gunlukGorevler', 'liveEvents', 'orders', 'vip'] as const;
  const bu = (k: Set<string>) => DORT.filter(g => k.has(g));
  expect(bu(olc({}))).toEqual([...DORT]);
  expect(bu(olc({ orders: { available: false }, takvim: { available: false } as never, vip: { available: false } as never,
    quest: { available: false } as never }))).toEqual([...DORT]);
  expect(bu(olc({ orders: { available: true } as never, takvim: { available: true } as never, vip: { available: true } as never,
    quest: { available: true, serverNow: 'x' } as never }))).toEqual([]);
});

test('okunmamış (sunucu cevap vermedi): dört satır KAPALI — soluk, CLOSED rozeti, › yok, basılmaz', async () => {
  const r = await kur();
  const t = rdl();
  for (const ad of KAPILI) {
    const ss = satirlar(r, ad);
    expect(ss.length).toBeGreaterThan(0);
    for (const s of ss) {
      expect(s.props.disabled).toBe(true);
      expect(s.props.accessibilityState).toEqual({ disabled: true });
      expect(s.props.accessibilityHint).toBe('Closed on the server right now');
      expect(rozetVar(s)).toBe(true);
      expect(yazilar(s).some(y => y.metin === '›')).toBe(false);
      const etiket = yazilar(s)[0];
      expect(etiket.renk).toBe(t.soluk);
    }
  }
  // Kapısız satırlar etkilenmez: açık, rozetsiz, ›. (HIGHWAY PASS RN-kapi-2'de kapılandı → DAILY CHALLENGE.)
  for (const ad of ['STREAK', 'BOARDS', 'DAILY CHALLENGE']) {
    expect([ad, satirlar(r, ad).length > 0]).toEqual([ad, true]);
    for (const s of satirlar(r, ad)) {
      expect(s.props.disabled).toBeFalsy();
      expect(rozetVar(s)).toBe(false);
      expect(yazilar(s).some(y => y.metin === '›')).toBe(true);
    }
  }
});

test('çekmece açılınca dört uç okunur; sunucu available:true → dört satır açık (rozet yok, ›, metin rengi)', async () => {
  mockSunucu = { ...ACIK_YANIT };
  const r = await kur();
  await bekle(10);
  const okunan = mockGet.mock.calls.map(c => c[0]);
  for (const ad of KAPILI) expect(okunan).toContain(UC[ad]);
  const t = rdl();
  for (const ad of KAPILI) {
    for (const s of satirlar(r, ad)) {
      expect(s.props.disabled).toBe(false);
      expect(rozetVar(s)).toBe(false);
      expect(yazilar(s).some(y => y.metin === '›')).toBe(true);
      expect(yazilar(s)[0].renk).toBe(t.metin);
      expect(s.props.accessibilityHint).toBeUndefined();
    }
  }
});

test('sunucu available:false → KAPALI; tek kapı kapalıyken yalnız o satır rozetli (aynı rol, kendi kapısı)', async () => {
  mockSunucu = { ...KAPALI_YANIT };
  let r = await kur();
  await bekle(10);
  for (const ad of KAPILI) for (const s of satirlar(r, ad)) expect(rozetVar(s)).toBe(true);
  act(() => son?.unmount());

  for (const kapali of KAPILI) {
    sezonDepolariniSifirla();
    useQuestDurumu.setState({ home: undefined, sonOkuma: undefined });
    queryClient.clear();
    ordersKapisiniSifirla();
    mockSunucu = { ...ACIK_YANIT, [UC[kapali]]: KAPALI_YANIT[UC[kapali]] };
    r = await kur();
    await bekle(10);
    for (const ad of KAPILI) {
      for (const s of satirlar(r, ad)) {
        expect([ad, rozetVar(s)]).toEqual([ad, ad === kapali]);
        expect([ad, s.props.disabled]).toEqual([ad, ad === kapali]);
      }
    }
    act(() => r.unmount());
  }
});

test('kapalı satıra basış (iOS .disabled): haptik YOK, çekmece AÇIK kalır, varış YOK', async () => {
  const r = await kur();
  for (const ad of KAPILI) {
    const s = satirlar(r, ad)[0];
    // RN Pressable `disabled` iken onPress'i çağırmaz; burada da basış dalı dürüst ölçülür.
    expect(s.props.disabled).toBe(true);
    await act(async () => { if (!s.props.disabled) s.props.onPress(); });
  }
  await bekle(250);
  expect(mockHis).not.toHaveBeenCalled();
  expect(useSkDurum.getState().cekmeceAcik).toBe(true);
  expect(mockYurut).not.toHaveBeenCalled();
});

test('açık satıra basış: his(light) + çekmece kapanır + yol yürür (iOS hapticFeedback(.light) + git)', async () => {
  mockSunucu = { ...ACIK_YANIT };
  const r = await kur();
  await bekle(10);
  const s = satirlar(r, 'VIP')[0];
  expect(s.props.disabled).toBe(false);
  await act(async () => { s.props.onPress(); });
  await bekle(250);
  expect(mockHis).toHaveBeenCalledWith('light');
  expect(useSkDurum.getState().cekmeceAcik).toBe(false);
  expect(mockYurut).toHaveBeenCalledWith('vip', mockNav);
});

test('TR: rozet "KAPALI", ipucu "Şu an sunucuda kapalı" (iOS SKKabuk.strings tr)', async () => {
  const i18n = jest.requireMock('i18next') as { language: string };
  i18n.language = 'tr';
  try {
    const r = await kur();
    const s = satirlar(r, 'ORDERS')[0];
    expect(rozetVar(s, 'KAPALI')).toBe(true);
    expect(rozetVar(s, 'CLOSED')).toBe(false);
    expect(s.props.accessibilityHint).toBe('Şu an sunucuda kapalı');
  } finally {
    i18n.language = 'en';
  }
});

test('ORDERS freni 45 sn (iOS OrdersViewModel.fetchIfStale); hata son okunanı silmez', async () => {
  mockSunucu = { '/orders/standings': { data: { available: true } } };
  kapilariTazele();
  await bekle(10);
  kapilariTazele();
  await bekle(10);
  expect(mockGet.mock.calls.filter(c => c[0] === '/orders/standings')).toHaveLength(1);
  const r = await kur();
  expect(rozetVar(satirlar(r, 'ORDERS')[0])).toBe(false);
  // Fren dolunca yeniden okunur; sunucu düşerse son okunan (açık) kalır — iOS sink hata dalı değeri silmez.
  act(() => r.unmount());
  ordersKapisiniSifirla({ veriKalir: true });
  mockSunucu = {};
  const r2 = await kur();
  await bekle(10);
  expect(mockGet.mock.calls.filter(c => c[0] === '/orders/standings')).toHaveLength(2);
  expect(rozetVar(satirlar(r2, 'ORDERS')[0])).toBe(false);
});
