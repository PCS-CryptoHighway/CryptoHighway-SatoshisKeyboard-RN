/**
 * Kalan beş sunucu kapısı + ray çipi kapalı rolü — iOS 9c31896f `SKCipKapisi`
 * (dokuz kapı) + `SKKapiDurumu.olc` + `SKRaySatiri.cipDugmesi`/`kapaliSoyle`
 * aynası (RN-kapi-2, orkestra "ilerle", 2026-10-08).
 *
 * Ölçülen:
 *  · CLASH · MINERIFT · TRAIN → uzak bayrak (`/config/flags`; iOS
 *    `FeatureGate.*SurfaceEnabled`), bayrak seti okunmamışsa ya da bayrak yoksa KAPALI
 *  · FIGHT ARENA → `GET /fight-arena/home` `available` · HIGHWAY PASS →
 *    `GET /season/home` `available`; okunmamış = KAPALI; frenler iOS 60/30 sn
 *  · ray çipi kapalıyken YERİNDE ve basılabilir; rengi `solukIkincil`,
 *    erişilebilirlik değeri ipucu; basınca GİTMEZ: uyarı haptiği + tost
 *    (başlık çipin adı, ileti "Closed on the server right now")
 *  · çekmece satırı aynı kapıyı aynı rolle taşır (CLOSED, disabled)
 */
import React from 'react';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
jest.mock('../../src/components/Avatar', () => () => null);
jest.mock('../../src/sk/bilgi/SkBilgiDugmesi', () => ({ SkBilgiDugmesi: () => null }));
jest.mock('../../src/sk/kabuk/ustBarOzeti', () => ({
  useUstBarOzeti: () => ({ avatarUrl: '', para: '-', gold: '-', h2o: '-', seri: 0, okunmamis: 0, bagli: false, cevrimici: 0 }),
  useUstBarTazele: () => () => undefined,
}));
const mockHis = jest.fn();
jest.mock('../../src/sk/kabuk/his', () => ({ his: (...a: unknown[]) => mockHis(...a) }));
const mockYurut = jest.fn();
// Varış tablosu (yol.ts) ekran kayıtlarını çeker; burada yalnız "itildi mi" ölçülür.
jest.mock('../../src/sk/kabuk/yol', () => ({
  yolYurut: (...a: unknown[]) => mockYurut(...a),
  bosKok: () => undefined,
  yolEkraniVarMi: () => true,
}));
jest.mock('../../src/sk/kabuk/SkAltNavigator', () => ({ dunyaRotasi: (d: string) => `SkDunya_${d}` }));
const mockSheet = jest.fn();
jest.mock('../../src/store/sheetStore', () => ({ SheetAPI: { open: (...a: unknown[]) => mockSheet(...a) } }));
const mockNav = { navigate: jest.fn() };
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => mockNav,
}));
type Yanit = { data?: unknown; error?: { message: string; status?: number } };
let mockSunucu: Record<string, Yanit> = {};
const mockGet = jest.fn(async (yol: string): Promise<Yanit> => mockSunucu[yol] ?? { data: undefined, error: { message: 'offline' } });
jest.mock('../../src/services/apiClient', () => ({
  apiClient: { get: (yol: string) => mockGet(yol), post: jest.fn(async () => ({ data: undefined, error: { message: 'x' } })) },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { SkRaySatiri } from '../../src/sk/kabuk/SkRaySatiri';
import { SkCekmece } from '../../src/sk/kabuk/SkCekmece';
import { useSkDurum } from '../../src/sk/kabuk/durum';
import { useQuestDurumu } from '../../src/store/questStore';
import { useFlagsStore } from '../../src/store/flagsStore';
import { useArena } from '../../src/sk/ekranlar/salon/durum';
import { sezonDepolariniSifirla, useSezonDeposu } from '../../src/sk/ekranlar/sezon/depo';
import { queryClient } from '../../src/providers/QueryProvider';
import { CIP_KAPISI, KAPI_BAYRAGI, kapilariTazele, olc, ordersKapisiniSifirla } from '../../src/sk/kabuk/kapi';
import { cipDilAnahtari, ray, type SkCip, type SkDunyaAdi } from '../../src/sk/kabuk/sozlesme';
import { skT } from '../../src/sk/kabuk/dil';
import { rdl } from '../../src/sk/kabuk/tema';

const IPUCU_EN = 'Closed on the server right now';
const BAYRAKLAR_ACIK = { CLASH_ENABLED: true, PHOTON_ENABLED: true, SK_TRAIN_ENABLED: true };
const ACIK_YANIT: Record<string, Yanit> = {
  '/orders/standings': { data: { available: true } },
  '/events/calendar': { data: { available: true, events: [] } },
  '/vip/status': { data: { available: true, tier: 0 } },
  '/quests/home': { data: { available: true, serverNow: '2026-10-08T10:00:00.000Z', quests: [] } },
  '/fight-arena/home': { data: { available: true } },
  '/season/home': { data: { available: false } },
};
/** Pro rayında kapılı çipler (iOS SKCipKapisi.kapi ile; sözleşmeden okunur, elle yazılmaz). */
const kapiliCipler = (d: SkDunyaAdi, pil: string) =>
  ray(d, pil).filter((c): c is SkCip & { hedef: { tur: 'yol'; yol: string } } => c.hedef.tur === 'yol' && c.hedef.yol in CIP_KAPISI);

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const bekle = async (ms = 0) => { await act(async () => { await new Promise(r => setTimeout(r, ms)); }); };
const rayKur = async (d: SkDunyaAdi) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<SkRaySatiri dunya={d} etkinCip={null} kokeDon={jest.fn()} />); });
  son = r;
  return r;
};
const cip = (r: ReactTestRenderer.ReactTestRenderer, ad: string) =>
  r.root.findAll(n => n.props.testID === `sk-cip-${ad}` && typeof n.props.onPress === 'function')[0];
const renk = (n: ReactTestRenderer.ReactTestInstance) => {
  const t = n.findAll(x => (x.type as unknown) === 'Text')[0];
  return [t.props.style].flat(5).reduce((a: string | undefined, s: { color?: string } | null) => (s && s.color) || a, undefined);
};
const sifirla = () => {
  sezonDepolariniSifirla();
  useArena.setState({ ev: undefined, evHatasi: false, sonOkuma: undefined });
  useQuestDurumu.setState({ home: undefined, sonOkuma: undefined });
  useFlagsStore.setState({ userFlags: undefined, globalFlags: undefined });
  queryClient.clear();
  ordersKapisiniSifirla();
};
/** Bütün kaynaklar okunmuş ve AÇIK (HIGHWAY PASS dahil). */
const hepsiAcik = async () => {
  mockSunucu = { ...ACIK_YANIT, '/season/home': { data: { available: true } } };
  useFlagsStore.setState({ userFlags: { ...BAYRAKLAR_ACIK } });
  await act(async () => {
    await Promise.all([useArena.getState().evGetir(), useSezonDeposu.getState().getir(false)]);
  });
};

beforeEach(() => {
  sifirla();
  mockSunucu = {};
  mockGet.mockClear();
  mockHis.mockClear();
  mockYurut.mockClear();
  mockSheet.mockClear();
  useSkDurum.setState({ altPil: { train: 'lessons', keyboard: 'workshop', signal: 'signals' }, proCoin: 'BTC', proPiyasa: 'BTC', rayCipi: {}, cekmeceAcik: false });
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
  useSkDurum.setState({ cekmeceAcik: false });
});

test('kapı tablosu = iOS SKCipKapisi.kapi (dokuz kapı, on iki yol); bayrak adları = iOS FeatureGate', () => {
  expect(CIP_KAPISI).toEqual({
    clash: 'clash', rift: 'rift', fightArena: 'fightArena', orders: 'orders', highwayPass: 'highwayPass',
    liveEvents: 'liveEvents', vip: 'vip',
    trainDersler: 'train', trainYollar: 'train', trainUstalik: 'train', trainIlerleme: 'train',
    dailyQuests: 'gunlukGorevler',
  });
  expect(KAPI_BAYRAGI).toEqual({ clash: 'CLASH_ENABLED', rift: 'PHOTON_ENABLED', train: 'SK_TRAIN_ENABLED' });
});

test('olc: okunmamış her şey KAPALI; bayrak yoksa ya da false ise KAPALI; yalnız sunucunun "açık"ı açar', () => {
  expect([...olc({})].sort()).toEqual(
    ['clash', 'fightArena', 'gunlukGorevler', 'highwayPass', 'liveEvents', 'orders', 'rift', 'train', 'vip'],
  );
  const acik = {
    orders: { available: true }, takvim: { available: true }, vip: { available: true },
    quest: { available: true, serverNow: 'x' }, arena: { available: true }, sezon: { available: true },
  } as never;
  expect(olc({ ...(acik as object), bayraklar: { userFlags: { ...BAYRAKLAR_ACIK }, globalFlags: undefined } }).size).toBe(0);
  // Bayrak seti okundu ama bayrak YOK → kapalı (iOS flags[key] ?? false).
  expect([...olc({ ...(acik as object), bayraklar: { userFlags: {}, globalFlags: undefined } })].sort()).toEqual(['clash', 'rift', 'train']);
  // Tek bayrak açık → yalnız o kapı açılır.
  expect([...olc({ ...(acik as object), bayraklar: { userFlags: { CLASH_ENABLED: true, PHOTON_ENABLED: false }, globalFlags: undefined } })].sort())
    .toEqual(['rift', 'train']);
  // available:false → kapalı.
  expect([...olc({ ...(acik as object), arena: { available: false }, sezon: { available: false },
    bayraklar: { userFlags: { ...BAYRAKLAR_ACIK }, globalFlags: undefined } } as never)].sort()).toEqual(['fightArena', 'highwayPass']);
});

test('kapilariTazele: arena ve sezon uçları okunur; frenler iOS (ARENA 60 sn, PASS 30 sn) — ikinci çağrı okumaz', async () => {
  mockSunucu = { ...ACIK_YANIT };
  kapilariTazele();
  await bekle(10);
  kapilariTazele();
  await bekle(10);
  const say = (u: string) => mockGet.mock.calls.filter(c => c[0] === u).length;
  expect(say('/fight-arena/home')).toBe(1);
  expect(say('/season/home')).toBe(1);
  expect(useArena.getState().ev?.available).toBe(true);
});

test('Pro rayı, okunmamış: kapılı çipler YERİNDE, solukIkincil, ipucu değeri, basılabilir; kapısız çip değişmez', async () => {
  const r = await rayKur('pro');
  const t = rdl();
  const kapili = kapiliCipler('pro', 'BTC');
  expect(kapili.map(c => c.hedef.yol).sort()).toEqual(['clash', 'fightArena', 'highwayPass', 'liveEvents', 'orders', 'rift', 'vip']);
  for (const c of kapili) {
    const n = cip(r, c.ad);
    expect([c.ad, !!n]).toEqual([c.ad, true]);
    expect([c.ad, n.props.disabled]).toEqual([c.ad, undefined]);
    expect([c.ad, renk(n)]).toEqual([c.ad, t.solukIkincil]);
    expect([c.ad, n.props.accessibilityValue]).toEqual([c.ad, { text: IPUCU_EN }]);
  }
  const kapisiz = ray('pro', 'BTC').find(c => c.hedef.tur === 'yol' && !(c.hedef.yol in CIP_KAPISI))!;
  const n = cip(r, kapisiz.ad);
  expect(renk(n)).toBe(t.soluk);
  expect(n.props.accessibilityValue).toEqual({ text: undefined });
});

test('kapalı çipe basış: GİTMEZ — uyarı haptiği + tost (başlık çipin adı, ileti ipucu); his(light) YOK', async () => {
  const r = await rayKur('pro');
  for (const c of kapiliCipler('pro', 'BTC')) {
    mockHis.mockClear();
    mockSheet.mockClear();
    await act(async () => { cip(r, c.ad).props.onPress(); });
    expect([c.ad, mockHis.mock.calls]).toEqual([c.ad, [['uyari']]]);
    expect(mockSheet).toHaveBeenCalledTimes(1);
    const [tur, props] = mockSheet.mock.calls[0];
    expect(tur).toBe('notice');
    expect(props).toEqual(expect.objectContaining({ title: skT(cipDilAnahtari(c), c.ad), message: IPUCU_EN }));
  }
  expect(mockYurut).not.toHaveBeenCalled();
});

test('sunucu açınca: Pro çipleri soluk (kapısız rolü), basınca his(light) + git, tost yok', async () => {
  await hepsiAcik();
  const r = await rayKur('pro');
  const t = rdl();
  for (const c of kapiliCipler('pro', 'BTC')) {
    if (c.hedef.yol === 'orders' || c.hedef.yol === 'liveEvents' || c.hedef.yol === 'vip') continue; // 1. dilimin kaynakları
    const n = cip(r, c.ad);
    expect([c.ad, renk(n)]).toEqual([c.ad, t.soluk]);
    expect([c.ad, n.props.accessibilityValue]).toEqual([c.ad, { text: undefined }]);
    mockHis.mockClear();
    await act(async () => { n.props.onPress(); });
    expect([c.ad, mockHis.mock.calls]).toEqual([c.ad, [['light']]]);
  }
  expect(mockSheet).not.toHaveBeenCalled();
});

test('Lessons rayı: SK_TRAIN_ENABLED yokken LESSONS · PATHS · MASTERCLASS · PROGRESS kapalı, TRUE MIND · TUTORIALS açık; bayrak açınca açılır', async () => {
  const t = rdl();
  let r = await rayKur('train');
  const train = kapiliCipler('train', 'lessons');
  expect(train.map(c => c.ad)).toEqual(['LESSONS', 'PATHS', 'MASTERCLASS', 'PROGRESS']);
  for (const c of train) expect([c.ad, renk(cip(r, c.ad))]).toEqual([c.ad, t.solukIkincil]);
  for (const ad of ['TRUE MIND', 'TUTORIALS']) expect([ad, renk(cip(r, ad))]).toEqual([ad, t.soluk]);
  act(() => r.unmount());
  useFlagsStore.setState({ userFlags: { SK_TRAIN_ENABLED: true } });
  r = await rayKur('train');
  for (const c of train) expect([c.ad, renk(cip(r, c.ad))]).toEqual([c.ad, t.soluk]);
});

test('TR: tost iletisi ve erişilebilirlik değeri "Şu an sunucuda kapalı" (iOS SKKabuk.strings tr)', async () => {
  const i18n = jest.requireMock('i18next') as { language: string };
  i18n.language = 'tr';
  try {
    const r = await rayKur('pro');
    const n = cip(r, 'CLASH');
    expect(n.props.accessibilityValue).toEqual({ text: 'Şu an sunucuda kapalı' });
    await act(async () => { n.props.onPress(); });
    expect(mockSheet.mock.calls[0][1]).toEqual(expect.objectContaining({ message: 'Şu an sunucuda kapalı' }));
  } finally {
    i18n.language = 'en';
  }
});

test('çekmece: CLASH · FIGHT ARENA · MINERIFT · HIGHWAY PASS satırları aynı kapıyla CLOSED + disabled; açınca açık', async () => {
  const satir = (r: ReactTestRenderer.ReactTestRenderer, ad: string) =>
    r.root.findAll(n => n.props.testID === `sk-cekmece-${ad}` && n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function');
  useSkDurum.setState({ cekmeceAcik: true });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<SkCekmece />); });
  son = r;
  const ADLAR = ['CLASH', 'FIGHT ARENA', 'MINERIFT', 'HIGHWAY PASS'];
  for (const ad of ADLAR) {
    const ss = satir(r, ad);
    expect([ad, ss.length > 0]).toEqual([ad, true]);
    for (const s of ss) expect([ad, s.props.disabled, s.props.accessibilityHint]).toEqual([ad, true, IPUCU_EN]);
  }
  act(() => r.unmount());
  await hepsiAcik();
  await act(async () => { r = ReactTestRenderer.create(<SkCekmece />); });
  son = r;
  for (const ad of ADLAR) for (const s of satir(r, ad)) expect([ad, s.props.disabled]).toEqual([ad, false]);
});
