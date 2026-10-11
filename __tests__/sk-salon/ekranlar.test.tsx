/**
 * A-21 · salon ekranları: gerçek bileşenler, gerçek zustand/react-query; yalnız
 * REST servisi (`servis.ts`), gezinme ve GOLD kancası sahte. Ölçülen:
 *   · GAME MODULES — kapılar (sunucu `available`, uzak bayraklar, M4 SK bayrakları),
 *     kartın gittiği yer (`yolYurut` → gerçek ekran ya da dürüst boş kök)
 *   · Dōjō kapısı — üç dürüst hâl (iskelet · OFFLINE · NOT OPEN), merdiven, kilit,
 *     ödül tablosu sırası, bout'un açılışı
 *   · Bout — touch-down (gesture-handler) + erişilebilirlik dokunuşu bant'a
 *     yazılır, süre bitince sunucuya gider, tören MERDİVEN YASASI'yla
 *   · Stance Chamber — sahiplik kilidi, kuşanma iOS anahtar adıyla saklanır
 *   · Dōjō odası — nötr/kuşanmış oda, kuşanma rayı, merdiven basamakları, mühür
 *   · Showcase — tavan sunucudan, seçim kilidi, gövde `itemIds`, Gold freni + makbuz
 */
import React from 'react';
import { Alert } from 'react-native';

jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
jest.mock('react-native-reanimated', () => ({
  ...require('react-native-reanimated/mock'),
  makeMutable: (v: unknown) => ({ value: v }),
  useFrameCallback: () => ({ setActive: () => {}, isActive: true, callbackId: 1 }),
}));
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: mockGoBack }),
}));
jest.mock('../../src/sk/ekranlar/salon/servis', () => ({
  ESYA_SAYFASI: 100,
  arenaEviGetir: jest.fn(),
  kosuBaslat: jest.fn(),
  kosuBitir: jest.fn(),
  vitrinGetir: jest.fn(),
  vitrinKaydet: jest.fn(),
  kozmetikKatalogGetir: jest.fn(),
  vitrinSlotuSatinAl: jest.fn(),
  tmeEviGetir: jest.fn(),
  tumEsyalariGetir: jest.fn(),
}));
const mockAltin: { v: unknown } = { v: undefined };
jest.mock('../../src/hook/inventory/inventory.hook', () => ({ useUserItem: () => ({ data: mockAltin.v }) }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { State } from 'react-native-gesture-handler';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import * as servis from '../../src/sk/ekranlar/salon/servis';
import { useArena, useKozmetik } from '../../src/sk/ekranlar/salon/durum';
import { useSecimler } from '../../src/sk/ekranlar/salon/secimler';
import { OyunSalonuEkrani } from '../../src/sk/ekranlar/salon/OyunSalonuEkrani';
import { DojoKapisiEkrani } from '../../src/sk/ekranlar/salon/DojoKapisiEkrani';
import { DovusSahnesi, GERI_SAYIM_MS } from '../../src/sk/ekranlar/salon/DovusSahnesi';
import { DurusOdasiEkrani } from '../../src/sk/ekranlar/salon/DurusOdasiEkrani';
import { DojoEviEkrani } from '../../src/sk/ekranlar/salon/DojoEviEkrani';
import { VitrinEkrani } from '../../src/sk/ekranlar/salon/VitrinEkrani';
import { HAT_KODLARI } from '../../src/sk/ekranlar/salon/kimlik';
import { useAuthStore } from '../../src/store/authStore';
import { useFlagsStore } from '../../src/store/flagsStore';
import type { ArenaEvi, KosuBasladi, KosuBitti, SalonEsyasi } from '../../src/sk/ekranlar/salon/tipler';

const S = servis as jest.Mocked<typeof servis>;
type R = ReactTestRenderer.ReactTestRenderer;

// Her test kendi ağacını söker: açık kalan bir bout'un pedleri (aynı gesture testId)
// sonraki testin dokunuşunu yutardı.
const acik: R[] = [];
const kur = async (el: React.ReactElement): Promise<R> => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  let r!: R;
  await act(async () => {
    r = ReactTestRenderer.create(<QueryClientProvider client={qc}>{el}</QueryClientProvider>);
  });
  await yerles();
  acik.push(r);
  return r;
};
/** react-query bildirimleri `setTimeout(0)` ile toplanır: gerçek saatte birkaç tık beklenir (sahte saatte gerekmez). */
const yerles = async () => {
  const sahteSaat = typeof (globalThis.setTimeout as unknown as { clock?: unknown }).clock === 'object';
  for (let i = 0; i < 6; i++) {
    await act(async () => {
      if (!sahteSaat) await new Promise(res => setTimeout(res, 0));
    });
  }
};
afterEach(() => {
  for (const r of acik.splice(0)) act(() => r.unmount());
});
// Makine yükü altında (load > 500) ilk render saniyeler sürebiliyor.
jest.setTimeout(30_000);
const hepsi = (r: R, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const var_ = (r: R, id: string) => hepsi(r, id).length > 0;
const metin = (n: ReactTestRenderer.ReactTestInstance | string): string =>
  typeof n === 'string' ? n : n.children.map(c => metin(c as never)).join('');
const yazi = (r: R, id: string) => metin(hepsi(r, id)[0]);
const bas = async (r: R, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPress === 'function')[0];
  if (!n) throw new Error(`basılacak yok: ${id}`);
  await act(async () => {
    n.props.onPress();
  });
};
const tumMetin = (r: R) => metin(r.root);

let sira = 0;
const esya = (itemCode: string, ek: Partial<SalonEsyasi> = {}): SalonEsyasi => ({
  id: `ue-${++sira}`,
  itemId: `i-${itemCode}`,
  itemCode,
  quantity: 1,
  availableQuantity: 1,
  name: itemCode,
  imageUrl: '',
  ...ek,
});

const EV: ArenaEvi = {
  available: true,
  serverNow: '2026-10-01T00:00:00Z',
  dayKey: '2026-10-01',
  daily: { fullSlotsUsed: 0, fullSlots: 3, halfSlots: 3, nextRewardPercent: 100 },
  rewardTable: { C: 20, A: 80, S: 120, B: 50 },
  katas: [
    { id: 'kata_01', index: 1, title: 'FIRST BREATH', line: 'The first strike is aimed at hesitation.', eventCount: 24, durationMs: 20000, locked: false, bestScore: 0, bestBand: 'A', clears: 1, firstClear: true },
    { id: 'kata_02', index: 2, title: 'TWIN GATES', line: '—', eventCount: 30, durationMs: 22000, locked: true, bestScore: 0, bestBand: null, clears: 0, firstClear: false },
  ],
};

const BOUT: KosuBasladi = {
  runId: 'run-1',
  serverNow: '2026-10-01T00:00:00Z',
  nextRewardPercent: 100,
  bestTape: null,
  kata: {
    id: 'kata_01',
    index: 1,
    title: 'FIRST BREATH',
    line: 'The first strike is aimed at hesitation.',
    chartVersion: 1,
    bpm: 80,
    durationMs: 2000,
    events: [
      { atMs: 500, verb: 'STRIKE' },
      { atMs: 1000, verb: 'PARRY' },
    ],
  },
};

const BITTI: KosuBitti = {
  scored: true,
  score: 200,
  scorePercent: 100,
  band: 'S',
  perfects: 2,
  hits: 0,
  misses: 0,
  rewardGold: 120,
  rewardSlot: 1,
  rewardPercent: 100,
  defeated: false,
  firstClear: true,
  newBest: true,
  bestScore: 200,
  unlockedKata: { id: 'kata_02', index: 2, title: 'Twin Gates' },
};

beforeEach(async () => {
  jest.clearAllMocks();
  mockAltin.v = undefined;
  await AsyncStorage.clear();
  useAuthStore.setState({ user: { uid: 'u1' } as never });
  useFlagsStore.setState({ userFlags: {}, globalFlags: {} });
  useArena.setState({
    ev: undefined,
    evHatasi: false,
    sonOkuma: undefined,
    aktifBout: undefined,
    baslayanKata: undefined,
    baslatmaHatasi: undefined,
    sonuc: undefined,
    gonderiliyor: false,
    gonderimHatasi: false,
  });
  useKozmetik.setState({ katalog: undefined, sonOkuma: undefined, satinAliniyor: false, hata: undefined, makbuz: undefined });
  useSecimler.setState({ yuklendi: false, durus: 'ronin', secim: '', otomatik: null, acikHatlar: new Set(), yururluk: null });
  S.tumEsyalariGetir.mockResolvedValue({ veri: [] });
  S.tmeEviGetir.mockResolvedValue({ veri: { available: false } });
});

describe('GAME MODULES', () => {
  it('sunucu kapalı + bayrak yok: yalnız iOS dövülüyor kartları; DŌJŌ yok', async () => {
    S.arenaEviGetir.mockResolvedValue({ veri: { available: false, serverNow: 'x' } });
    const r = await kur(<OyunSalonuEkrani />);
    expect(S.arenaEviGetir).toHaveBeenCalledTimes(1);
    expect(var_(r, 'salon-kart-dojo')).toBe(false);
    expect(var_(r, 'salon-kart-mergefall')).toBe(true);
    expect(var_(r, 'salon-kart-minerift')).toBe(true);
    expect(['clash', 'lsa', 'laser', 'arena', 'mergeFall', 'btcFall', 'rift'].some(k => var_(r, `salon-kart-${k}`))).toBe(false);
  });

  it('DŌJŌ: sunucu açarsa; günlük satır ZERO LAW; dokunuş kapıya (devralınan fightArena)', async () => {
    S.arenaEviGetir.mockResolvedValue({ veri: EV });
    const r = await kur(<OyunSalonuEkrani />);
    expect(yazi(r, 'salon-dojo-gunluk')).toBe('TODAY ALL 3 FULL-REWARD BOUTS OPEN');
    await bas(r, 'salon-kart-dojo');
    expect(mockNavigate).toHaveBeenLastCalledWith('SkSalonDojoKapisi', undefined);
  });

  it('M4 kartları bayrak arkasından; ekranı olmayan dürüst boş köke, LIVE çipi yok', async () => {
    S.arenaEviGetir.mockResolvedValue({ veri: { available: false, serverNow: 'x' } });
    useFlagsStore.setState({
      userFlags: { CLASH_ENABLED: true, PHOTON_ENABLED: true, SK_LFK_ENABLED: true, SK_ARENA_ENABLED: true, SK_BTC_FALL_ENABLED: true, SK_MERGE_FALL_ENABLED: false },
    });
    const r = await kur(<OyunSalonuEkrani />);
    for (const k of ['clash', 'btcFall', 'rift', 'lsa', 'laser', 'arena']) expect([k, var_(r, `salon-kart-${k}`)]).toEqual([k, true]);
    expect(var_(r, 'salon-kart-mergeFall')).toBe(false);
    expect(var_(r, 'salon-kart-mergefall')).toBe(false); // BTC FALL yerini aldı
    expect(var_(r, 'salon-kart-rift-canli')).toBe(true); // MineRift Android'de gerçek ekran
    expect(var_(r, 'salon-kart-lsa-canli')).toBe(false);
    await bas(r, 'salon-kart-lsa');
    expect(mockNavigate).toHaveBeenLastCalledWith('SkBosKok', { yol: 'lsa' });
    await bas(r, 'salon-kart-arena');
    expect(mockNavigate).toHaveBeenLastCalledWith('SkBosKok', { yol: 'arenaDuel' });
    await bas(r, 'salon-kart-rift');
    expect(mockNavigate).toHaveBeenLastCalledWith('MineRift', undefined);
  });
});

describe('Dōjō kapısı', () => {
  it('merdiven: kilitli satır basılmaz; açık satır koşu başlatır ve bout tam ekran açılır', async () => {
    S.arenaEviGetir.mockResolvedValue({ veri: EV });
    S.kosuBaslat.mockResolvedValue({ veri: BOUT });
    const r = await kur(<DojoKapisiEkrani />);
    expect(var_(r, 'salon-kapi-slotlar')).toBe(true);
    expect(hepsi(r, 'salon-slot-0-bos').length).toBe(1);
    expect(r.root.findAll(n => typeof n.type === 'string' && /^salon-kusak-/.test(n.props.testID ?? '')).map(n => n.props.testID)).toEqual([
      'salon-kusak-S',
      'salon-kusak-A',
      'salon-kusak-B',
      'salon-kusak-C',
    ]);
    const kilitli = r.root.findAll(n => n.props.testID === 'salon-kata-kata_02' && n.props.disabled !== undefined)[0];
    expect(kilitli.props.disabled).toBe(true);
    await bas(r, 'salon-kata-kata_02');
    expect(S.kosuBaslat).not.toHaveBeenCalled();
    await bas(r, 'salon-kata-kata_01');
    expect(S.kosuBaslat).toHaveBeenCalledWith('kata_01');
    expect(var_(r, 'salon-bout')).toBe(true);
  });

  it('okunamadı → OFFLINE; sunucu kapalı → NOT OPEN; ikisi aynı şekle sahip değil', async () => {
    S.arenaEviGetir.mockResolvedValue({ hata: { message: 'Network request failed' } });
    const a = await kur(<DojoKapisiEkrani />);
    expect(var_(a, 'salon-kapi-offline')).toBe(true);
    expect(var_(a, 'salon-kapi-kapali')).toBe(false);
    expect(var_(a, 'salon-kapi-odul')).toBe(false); // bilinmeyen tablo çizilmez
    useArena.setState({ sonOkuma: undefined });
    S.arenaEviGetir.mockResolvedValue({ veri: { available: false, serverNow: 'x' } });
    const b = await kur(<DojoKapisiEkrani />);
    expect(var_(b, 'salon-kapi-kapali')).toBe(true);
    expect(var_(b, 'salon-kapi-offline')).toBe(false);
  });

  it('duruş şeridi Stance Chamber yoluna gider', async () => {
    S.arenaEviGetir.mockResolvedValue({ veri: EV });
    const r = await kur(<DojoKapisiEkrani />);
    await bas(r, 'salon-kapi-durus');
    expect(mockNavigate).toHaveBeenLastCalledWith('SkSalonDurusOdasi', undefined);
  });
});

describe('Bout', () => {
  afterEach(() => jest.useRealTimers());

  it('touch-down bant’a yazılır, süre bitince sunucuya gider; tören kapıyı birincil gösterir', async () => {
    jest.useFakeTimers({ now: new Date('2026-10-01T10:00:00Z') });
    let coz!: (v: { veri: KosuBitti }) => void;
    S.kosuBitir.mockReturnValue(new Promise(res => (coz = res)) as never);
    useArena.setState({ aktifBout: BOUT });
    const r = await kur(<DovusSahnesi bout={BOUT} />);
    expect(var_(r, 'salon-bout-gerisayim')).toBe(true);
    expect(yazi(r, 'salon-bout-sayac')).toBe('TO 2');

    // Geri sayımdaki dokunuş bant'a yazılmaz.
    act(() => fireGestureHandler(getByGestureTestId('salon-ped-jest-STRIKE'), [{ state: State.BEGAN }, { state: State.END }]));
    await act(async () => {
      jest.advanceTimersByTime(GERI_SAYIM_MS + 520);
    });
    expect(var_(r, 'salon-bout-gerisayim')).toBe(false);
    act(() => fireGestureHandler(getByGestureTestId('salon-ped-jest-STRIKE'), [{ state: State.BEGAN }, { state: State.END }]));
    expect(yazi(r, 'salon-bout-sayac')).toBe('1/2');
    expect(yazi(r, 'salon-bout-yargi')).toBe('PERFECT');

    await act(async () => {
      jest.advanceTimersByTime(600); // t = 1120: PARRY ±150 içinde → HIT
    });
    const ped = r.root.findAll(n => n.props.testID === 'salon-ped-PARRY' && n.props.onAccessibilityTap)[0];
    act(() => ped.props.onAccessibilityTap());
    expect(yazi(r, 'salon-bout-sayac')).toBe('2/2');
    expect(yazi(r, 'salon-bout-yargi')).toBe('HIT');

    await act(async () => {
      jest.advanceTimersByTime(2000);
    });
    expect(S.kosuBitir).toHaveBeenCalledTimes(1);
    expect(S.kosuBitir).toHaveBeenCalledWith('run-1', [
      { tMs: 520, verb: 'STRIKE' },
      { tMs: 1120, verb: 'PARRY' },
    ]);
    expect(var_(r, 'salon-bout-gonderim')).toBe(true);

    await act(async () => {
      coz({ veri: BITTI });
    });
    expect(yazi(r, 'salon-toren-kusak')).toBe('S');
    expect(yazi(r, 'salon-toren-gold')).toBe('+120 GOLD');
    expect(tumMetin(r)).toContain('KATA 02 · TWIN GATES ›');
    expect(var_(r, 'salon-toren-birdaha')).toBe(true); // tekrar hakkı kaybolmaz
    S.kosuBaslat.mockResolvedValue({ veri: { ...BOUT, runId: 'run-2' } });
    await bas(r, 'salon-toren-kapi');
    expect(S.kosuBaslat).toHaveBeenLastCalledWith('kata_02');
  });

  it('yenilgi: kapı gelse bile yeniden saldır; gönderim düşerse SIGNAL LOST + yeniden gönder', async () => {
    jest.useFakeTimers({ now: new Date('2026-10-01T10:00:00Z') });
    S.kosuBitir.mockResolvedValueOnce({ hata: { message: 'offline' } }).mockResolvedValueOnce({ veri: { ...BITTI, defeated: true, band: 'D', rewardGold: 0 } });
    useArena.setState({ aktifBout: BOUT });
    const r = await kur(<DovusSahnesi bout={BOUT} />);
    await act(async () => {
      jest.advanceTimersByTime(GERI_SAYIM_MS + 2000 + 400);
    });
    expect(var_(r, 'salon-bout-yeniden-gonder')).toBe(true);
    await bas(r, 'salon-bout-yeniden-gonder');
    expect(S.kosuBitir).toHaveBeenCalledTimes(2);
    expect(var_(r, 'salon-toren-yenilgi')).toBe(true);
    expect(var_(r, 'salon-toren-yenidensaldir')).toBe(true);
    expect(var_(r, 'salon-toren-kapi')).toBe(false);
  });
});

describe('Stance Chamber', () => {
  it('sahiplik kilidi; kuşanma iOS anahtarıyla saklanır', async () => {
    S.tumEsyalariGetir.mockResolvedValue({ veri: [esya('BUSHIDO_ENSO_BRUSH')] });
    const r = await kur(<DurusOdasiEkrani />);
    expect(var_(r, 'salon-durus-kusanili')).toBe(true); // RONIN
    await bas(r, 'salon-durus-kart-tempest');
    expect(var_(r, 'salon-durus-kilit')).toBe(true);
    expect(tumMetin(r)).toContain('OPENS WITH TEMPEST OWNERSHIP'); // büyük harf rol stilinde
    expect(tumMetin(r)).toContain('0/5 pieces held');
    await bas(r, 'salon-durus-kart-bushido');
    await bas(r, 'salon-durus-kusan');
    expect(var_(r, 'salon-durus-kusanili')).toBe(true);
    expect(await AsyncStorage.getItem('fightArenaStance')).toBe('bushido');
  });

  // RN Blok 179 ← iOS 171/185: imza ve KUŞANILI çipi tablodan (EN aynı, TR çevrilir).
  it('EN + TR: duruş imzası ve kuşanılı çipi iOS tablosundan', async () => {
    S.tumEsyalariGetir.mockResolvedValue({ veri: [] });
    const en = await kur(<DurusOdasiEkrani />);
    expect(tumMetin(en)).toContain('BALANCED FORM');
    expect(tumMetin(en)).toContain('EQUIPPED');
    const i18n = jest.requireMock('i18next') as { language: string };
    i18n.language = 'tr';
    try {
      const tr = await kur(<DurusOdasiEkrani />);
      expect(tumMetin(tr)).toContain('DENGELİ FORM');
      expect(tumMetin(tr)).toContain('KUŞANILI');
      expect(tumMetin(tr)).not.toContain('BALANCED FORM');
    } finally {
      i18n.language = 'en';
    }
  });
});

describe('Dōjō odası', () => {
  it('kuşanılmamış oda NORM ve dolu; kanıtlı hat kuşanılınca oda hattı tutar', async () => {
    const k = HAT_KODLARI.bushido;
    S.tumEsyalariGetir.mockResolvedValue({ veri: [esya(k[0], { origin: 'EARNED' }), esya(k[1], { origin: 'EARNED' }), esya(k[2], { origin: 'EARNED' })] });
    S.tmeEviGetir.mockResolvedValue({ veri: { available: true, state: { streakDays: 9 } } });
    const r = await kur(<DojoEviEkrani />);
    expect(var_(r, 'salon-dojo-notr')).toBe(true);
    expect(var_(r, 'salon-dojo-unvan')).toBe(false);
    expect(var_(r, 'salon-dojo-muhur')).toBe(true);
    expect(var_(r, 'salon-basamak-bushido-durus-acik')).toBe(true);
    expect(var_(r, 'salon-basamak-bushido-ad-kapali')).toBe(true);
    expect(var_(r, 'salon-hat-bushido-doktrin')).toBe(true); // 3/5: oda cümleyi tutar
    expect(var_(r, 'salon-hat-tempest-doktrin')).toBe(false);
    expect(tumMetin(r)).toContain('EARNED'); // üç parça da EARNED → kanıtlı rütbe çipi

    await bas(r, 'salon-kusan-bushido');
    expect(var_(r, 'salon-dojo-kusanmis')).toBe(true);
    expect(yazi(r, 'salon-dojo-unvan')).toContain('STILL HAND');
    expect(await AsyncStorage.getItem('identityAmbienceLine')).toBe('bushido');
    expect(var_(r, `salon-dojo-parca-${k[0]}-sahip`)).toBe(true);
    expect(var_(r, `salon-dojo-parca-${k[4]}-eksik`)).toBe(true); // eksiklik görünür

    // Kilitli hat kuşanılamaz.
    const tempest = r.root.findAll(n => n.props.testID === 'salon-kusan-tempest' && n.props.disabled !== undefined)[0];
    expect(tempest.props.disabled).toBe(true);
  });

  it('TME kapalıysa mühür doğmaz', async () => {
    const r = await kur(<DojoEviEkrani />);
    expect(var_(r, 'salon-dojo-muhur')).toBe(false);
  });
});

describe('Showcase', () => {
  const KATALOG = { showcase: { slots: 4, bonus: 1, maxBonus: 3, nextPriceGold: 1000 }, nameColor: { current: null, palette: [], priceGold: 500 } };

  it('tavan SUNUCUDAN (4); seçim tavanda kilitlenir; kaydet `itemIds` gönderir', async () => {
    const e = [1, 2, 3, 4, 5].map(i => esya(`ITEM_${i}`, { id: `ue-v${i}` }));
    S.tumEsyalariGetir.mockResolvedValue({ veri: e });
    S.vitrinGetir.mockResolvedValue({ veri: { items: [{ id: 'ue-v1', name: 'ITEM_1', imageUrl: '' }] } });
    S.kozmetikKatalogGetir.mockResolvedValue({ veri: KATALOG });
    S.vitrinKaydet.mockResolvedValue({ veri: { items: [] } });
    const r = await kur(<VitrinEkrani />);
    expect(S.kozmetikKatalogGetir).toHaveBeenCalled();
    expect(yazi(r, 'salon-vitrin-sayac')).toBe('1 / 4');
    expect(hepsi(r, 'salon-vitrin-yuva-0-dolu').length).toBe(1);
    expect(hepsi(r, 'salon-vitrin-yuva-3-bos').length).toBe(1); // satın alınmış 4. yuva çizilir
    for (const i of [2, 3, 4]) await bas(r, `salon-vitrin-esya-ue-v${i}`);
    expect(yazi(r, 'salon-vitrin-sayac')).toBe('4 / 4');
    const besinci = r.root.findAll(n => n.props.testID === 'salon-vitrin-esya-ue-v5' && n.props.disabled !== undefined)[0];
    expect(besinci.props.disabled).toBe(true);
    await bas(r, 'salon-vitrin-kaydet');
    expect(S.vitrinKaydet).toHaveBeenCalledWith(['ue-v1', 'ue-v2', 'ue-v3', 'ue-v4']);
  });

  it('Gold yetmiyorsa slot tuşu çalışmaz ve eksiği yazar', async () => {
    mockAltin.v = { availableQuantity: 400 };
    S.vitrinGetir.mockResolvedValue({ veri: { items: [] } });
    S.kozmetikKatalogGetir.mockResolvedValue({ veri: KATALOG });
    const r = await kur(<VitrinEkrani />);
    expect(yazi(r, 'salon-vitrin-bakiye')).toBe('YOU HOLD 400 GOLD');
    expect(yazi(r, 'salon-vitrin-eksik')).toBe('600 GOLD SHORT');
    const tus = r.root.findAll(n => n.props.testID === 'salon-vitrin-slot' && n.props.disabled !== undefined)[0];
    expect(tus.props.disabled).toBe(true);
  });

  it('TR: onay penceresinde Gold adedi TR ayraçla (KARAR 52 i, R-K6b)', async () => {
    const i18n = jest.requireMock('i18next') as { language: string };
    i18n.language = 'tr';
    try {
      mockAltin.v = { availableQuantity: 2500 };
      S.vitrinGetir.mockResolvedValue({ veri: { items: [] } });
      S.kozmetikKatalogGetir.mockResolvedValue({ veri: KATALOG });
      const uyari = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
      const r = await kur(<VitrinEkrani />);
      await bas(r, 'salon-vitrin-slot');
      const [, govde, tuslar] = uyari.mock.calls[0] as [string, string, { text: string }[]];
      expect(govde).toContain('1.000');
      expect(govde).toContain('2.500');
      expect(govde).not.toMatch(/\d,\d{3}/);
      expect(tuslar[1].text).toContain('1.000');
      uyari.mockRestore();
    } finally {
      i18n.language = 'en';
    }
  });

  it('FREN: tek dokunuş ağa gitmez; onayda ödenir, makbuz sunucunun cevabı', async () => {
    mockAltin.v = { availableQuantity: 2500 };
    S.vitrinGetir.mockResolvedValue({ veri: { items: [] } });
    S.kozmetikKatalogGetir.mockResolvedValue({ veri: KATALOG });
    S.vitrinSlotuSatinAl.mockResolvedValue({ veri: { spentGold: 1000, showcaseSlots: 5 } });
    const uyari = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const r = await kur(<VitrinEkrani />);
    await bas(r, 'salon-vitrin-slot');
    expect(S.vitrinSlotuSatinAl).not.toHaveBeenCalled();
    const [baslik, govde, tuslar] = uyari.mock.calls[0] as [string, string, { text: string; onPress?: () => void }[]];
    expect(baslik.length).toBeGreaterThan(0);
    expect(govde).toBe('Your showcase goes from 4 slots to 5.\nCost: 1,000 Gold.\nYou hold 2,500 Gold; 1,500 remains after this.');
    expect(tuslar.map(t => t.text)).toEqual([expect.any(String), 'Pay 1,000 Gold']);
    await act(async () => {
      tuslar[1].onPress!();
    });
    expect(S.vitrinSlotuSatinAl).toHaveBeenCalledTimes(1);
    expect(var_(r, 'salon-vitrin-makbuz')).toBe(true);
    expect(tumMetin(r)).toContain('1,000 Gold left your balance.');
    expect(tumMetin(r)).toContain('Your showcase now holds 5.');
    uyari.mockRestore();
  });
});
