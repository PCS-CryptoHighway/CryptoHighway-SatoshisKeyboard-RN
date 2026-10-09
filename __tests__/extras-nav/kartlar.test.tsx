/**
 * Activity EXTRAS (Blok 158) — iOS 72a330b9 `OrderPresenceCard` · `DailyChallengeActivityCard` ·
 * `GameModulesCard` aynası. Sahte olan YALNIZ veri ucu (`useOrderStandings` · gün görevi /
 * arena deposunun ağ okuması), gezinme ve fx; hesap (`aktivite/ekstra.ts`) ve dil kapısı gerçek.
 * EN + TR. Nöbet `tools/nobet/extras_nav.py`.
 */
import React from 'react';

let mockStandings: unknown;
jest.mock('../../src/sk/ekranlar/lonca/orders/useOrders', () => ({
  ...jest.requireActual('../../src/sk/ekranlar/lonca/orders/useOrders'),
  useOrderStandings: () => ({ data: mockStandings }),
}));
const mockGit = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: jest.fn() }),
}));
jest.mock('../../src/sk/kabuk/yol', () => ({
  yolYurut: (yol: string) => {
    mockGit(yol);
    return true;
  },
}));
const mockFx: string[] = [];
jest.mock('../../src/sk/fx/fx', () => ({
  fx: {
    his: (t = 'light') => mockFx.push(`his:${t}`),
    eylem: (s: string, h?: string) => mockFx.push(`eylem:${s}${h ? ':' + h : ''}`),
    sistem: (s: string, h?: string) => mockFx.push(`sistem:${s}${h ? ':' + h : ''}`),
    ses: () => {},
  },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '../../src/localization/locales/en.json';
import tr from '../../src/localization/locales/tr.json';
import OrderVarligiKarti from '../../src/screens/ActivityScreen/components/EkstraKartlar/OrderVarligiKarti';
import GunlukGorevKarti from '../../src/screens/ActivityScreen/components/EkstraKartlar/GunlukGorevKarti';
import OyunModulleriKarti from '../../src/screens/ActivityScreen/components/EkstraKartlar/OyunModulleriKarti';
import { useGunlukDurumu } from '../../src/sk/ekranlar/ilerleme/durum';
import { useArena } from '../../src/sk/ekranlar/salon/durum';
import { gosterilenAciklama, gosterilenAd } from '../../src/sk/ekranlar/ilerleme/kurallar';
import { gunlukGorevCoz, type GunlukGorev, type GunlukModifier } from '../../src/sk/ekranlar/ilerleme/tipler';

beforeAll(async () => {
  await i18next.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: false,
    resources: { en: { translation: en }, tr: { translation: tr } },
    interpolation: { escapeValue: false },
  });
});

const dil = async (d: 'en' | 'tr') => {
  await act(async () => {
    await i18next.changeLanguage(d);
  });
};

jest.useFakeTimers();
const acik: ReactTestRenderer.ReactTestRenderer[] = [];
afterEach(async () => {
  await act(async () => acik.splice(0).forEach(t => t.unmount()));
  mockGit.mockClear();
  mockFx.length = 0;
  await dil('en');
});

const ciz = async (el: React.ReactElement) => {
  let t!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    t = ReactTestRenderer.create(el);
  });
  acik.push(t);
  return t;
};

const metinler = (t: ReactTestRenderer.ReactTestRenderer) =>
  t.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => (Array.isArray(n.props.children) ? n.props.children.join('') : String(n.props.children ?? '')));

const bas = async (t: ReactTestRenderer.ReactTestRenderer, testID: string) => {
  const d = t.root.findAll(n => n.props.testID === testID && typeof n.props.onPress === 'function')[0];
  await act(async () => d.props.onPress());
};

// ── ORDER PRESENCE ─────────────────────────────────────────────────────────
const STANDINGS = (o: Record<string, unknown> = {}) => ({
  available: true,
  weekKey: '2026-W41',
  orders: [
    { order: 'BUSHIDO', points: 900, members: 40, perCapita: 22 },
    { order: 'TEMPEST', points: 600, members: 1200, perCapita: 0.5 },
    { order: 'TETSU', points: 100, members: 7, perCapita: 14 },
  ],
  me: { order: 'TEMPEST', points: 340, rank: 12 },
  feed: [{ username: 'satoshi_9', kind: 'JOIN', label: 'joined the Order', at: '2026-10-09T10:00:00Z' }],
  ...o,
});

describe('Order Presence (iOS OrderPresenceCard)', () => {
  it('sıfır iz: okunmadı · kapalı · Order yok · Order sıralamada yok', async () => {
    for (const s of [undefined, { available: false }, STANDINGS({ available: false }), STANDINGS({ me: null }), STANDINGS({ me: { order: 'NONE', points: 1, rank: null } })]) {
      mockStandings = s;
      const t = await ciz(<OrderVarligiKarti />);
      expect(t.toJSON()).toBeNull();
    }
  });

  it('EN: halk adı · üye + Order sırası + puan · akış ipucu; dokunuş → orders, his light + select', async () => {
    mockStandings = STANDINGS();
    const t = await ciz(<OrderVarligiKarti />);
    const m = metinler(t);
    expect(m).toContain('YOU · THE STORMBORN'); // `.bolum` rolü büyük harf (iOS RDLYazi .uppercase)
    expect(m).toContain('1.2K strong · your order #2 · your 340');
    expect(m).toContain('satoshi_9 · joined the Order');
    await bas(t, 'activity-order-varligi');
    expect(mockGit).toHaveBeenCalledWith('orders');
    expect(mockFx).toEqual(['his:light', 'eylem:select']);
  });

  it('ZERO LAW: puan 0 → ileri bakan cümle; üye 0 → The Convergence; akış boş → ipucu yok', async () => {
    mockStandings = STANDINGS({
      orders: [{ order: 'TETSU', points: 0, members: 0, perCapita: 0 }],
      me: { order: 'TETSU', points: 0, rank: null },
      feed: [],
    });
    const t = await ciz(<OrderVarligiKarti />);
    const m = metinler(t);
    expect(m).toContain('YOU · THE UNBROKEN');
    expect(m).toContain('your order #1 · The Convergence · your first mark awaits');
    expect(m.join(' ')).not.toMatch(/your 0\b/);
  });

  it('TR: başlık ve alt satır tablodan (iOS 163 `purchase.orders.people.*` · `orders.presence.*`), sayı TR biçimli', async () => {
    await dil('tr');
    mockStandings = STANDINGS();
    let t = await ciz(<OrderVarligiKarti />);
    let m = metinler(t);
    expect(m).toContain('SEN · STORMBORN'); // TR'de "the" taşınmaz (iOS 163)
    // TR kısa biçimde sayı ile ek arasında bölünmez boşluk (iOS `formatToShortNumber` TR aynı).
    expect(m).toContain("1,2\u00a0B kişi · Order'ın #2 sırada · katkın 340");
    mockStandings = STANDINGS({
      orders: [{ order: 'TETSU', points: 0, members: 0, perCapita: 0 }],
      me: { order: 'TETSU', points: 0, rank: null },
      feed: [],
    });
    t = await ciz(<OrderVarligiKarti />);
    m = metinler(t);
    expect(m).toContain('SEN · UNBROKEN');
    expect(m).toContain("Order'ın #1 sırada · The Convergence · ilk katkın seni bekliyor");
  });
});

// ── DAILY CHALLENGE ────────────────────────────────────────────────────────
const MOD = (o: Partial<GunlukModifier> = {}): GunlukModifier => ({
  id: 'SHORT_WATCH',
  title: 'Short Watch',
  description: 'A short target — and the lightest purse on the board.',
  bonusMultiplier: 1,
  targetScore: 4,
  ...o,
});
const GOREV = (m: GunlukModifier, resetsAt = '2026-10-10T00:00:00.000Z'): GunlukGorev => ({
  date: '2026-10-09',
  modifier: m,
  resetsAt,
  serverTime: '2026-10-09T20:00:00.000Z',
});

describe('Daily Challenge (iOS DailyChallengeActivityCard)', () => {
  beforeEach(() => {
    jest.setSystemTime(new Date('2026-10-09T20:00:00.000Z'));
    useGunlukDurumu.setState({ gorevOku: jest.fn(async () => {}) });
  });

  it('sıfır iz: görev okunmadıysa kart yok (sahte "Today\'s Mission" yok) — ama okuma tetiklenir', async () => {
    const oku = jest.fn(async () => {});
    useGunlukDurumu.setState({ gorev: undefined, gorevOku: oku });
    const t = await ciz(<GunlukGorevKarti />);
    expect(t.toJSON()).toBeNull();
    expect(oku).toHaveBeenCalled();
  });

  it('EN: başlık · modifier adı + gövde · nötr çarpan çip basmaz · sayaç UTC · ENTER; dokunuş → dailyChallenge, tab + light', async () => {
    useGunlukDurumu.setState({ gorev: GOREV(MOD()) });
    const t = await ciz(<GunlukGorevKarti />);
    const m = metinler(t);
    expect(m).toEqual(expect.arrayContaining(['DAILY OPERATION', 'Short Watch', 'A short target — and the lightest purse on the board.', '04:00:00', 'UTC', 'ENTER', 'DAILY OP']));
    expect(m.join(' ')).not.toMatch(/REWARD/);
    await bas(t, 'activity-gunluk-gorev');
    expect(mockGit).toHaveBeenCalledWith('dailyChallenge');
    expect(mockFx).toEqual(['eylem:tab:light']);
  });

  it('çarpan çipi yalnız ≠ 1 ve > 0 (0,5x tabanın altı; 1,5x altın) · sayaç okunamazsa SYNCING (TR EŞİTLENİYOR)', async () => {
    useGunlukDurumu.setState({ gorev: GOREV(MOD({ bonusMultiplier: 1.5 }), 'bozuk') });
    let t = await ciz(<GunlukGorevKarti />);
    expect(metinler(t)).toEqual(expect.arrayContaining(['1.5x REWARD', 'SYNCING']));
    expect(t.root.findAll(n => n.props.testID === 'activity-gunluk-carpan-altin').length).toBeGreaterThan(0);
    useGunlukDurumu.setState({ gorev: GOREV(MOD({ bonusMultiplier: 0.5 })) });
    t = await ciz(<GunlukGorevKarti />);
    expect(metinler(t)).toContain('0.5x REWARD');
    expect(t.root.findAll(n => n.props.testID === 'activity-gunluk-carpan-altin')).toHaveLength(0);
    useGunlukDurumu.setState({ gorev: GOREV(MOD({ bonusMultiplier: 0 })) });
    t = await ciz(<GunlukGorevKarti />);
    expect(metinler(t).join(' ')).not.toMatch(/REWARD/);
    await dil('tr');
    useGunlukDurumu.setState({ gorev: GOREV(MOD(), 'bozuk') });
    t = await ciz(<GunlukGorevKarti />);
    expect(metinler(t)).toContain('EŞİTLENİYOR');
  });

  it('TR: ad + gövde sunucunun `tr` alanından; `tr` yoksa ad EN, gövde "—" (İngilizceye düşmez)', async () => {
    await dil('tr');
    useGunlukDurumu.setState({ gorev: GOREV(MOD({ tr: { title: 'Short Watch', description: 'Kısa bir hedef — ve panodaki en hafif kese.' }, bonusMultiplier: 1.5 })) });
    let t = await ciz(<GunlukGorevKarti />);
    expect(metinler(t)).toEqual(expect.arrayContaining(['GÜNLÜK OPERASYON', 'Short Watch', 'Kısa bir hedef — ve panodaki en hafif kese.', 'GİR', '1,5x ÖDÜL']));
    useGunlukDurumu.setState({ gorev: GOREV(MOD()) });
    t = await ciz(<GunlukGorevKarti />);
    expect(metinler(t)).toEqual(expect.arrayContaining(['Short Watch', '—']));
    expect(metinler(t)).not.toContain('A short target — and the lightest purse on the board.');
  });

  it('çözücü `tr` alanını okur; gösterilen ad/gövde tek kapı', async () => {
    const g = gunlukGorevCoz({
      date: '2026-10-09',
      resetsAt: '2026-10-10T00:00:00.000Z',
      serverTime: '2026-10-09T20:00:00.000Z',
      modifier: { ...MOD(), tr: { title: 'Short Watch', description: 'Kısa.' } },
    });
    expect(g?.modifier.tr).toEqual({ title: 'Short Watch', description: 'Kısa.' });
    expect(gosterilenAd(MOD({ tr: { title: 'TR AD', description: 'x' } }), 'tr')).toBe('TR AD');
    expect(gosterilenAd(MOD({ tr: { title: 'TR AD', description: 'x' } }), 'en')).toBe('Short Watch');
    expect(gosterilenAciklama(MOD(), 'tr')).toBe('—');
    expect(gosterilenAciklama(MOD(), 'en')).toBe('A short target — and the lightest purse on the board.');
  });
});

// ── GAME MODULES ───────────────────────────────────────────────────────────
describe('Game Modules (iOS GameModulesCard)', () => {
  it('sıfır iz: arena okunmadı ya da kapalı → kart yok (okuma tetiklenir)', async () => {
    for (const ev of [undefined, { available: false, serverNow: '2026-10-09T20:00:00Z' }]) {
      const getir = jest.fn();
      useArena.setState({ ev: ev as never, bayatsaGetir: getir });
      const t = await ciz(<OyunModulleriKarti />);
      expect(t.toJSON()).toBeNull();
      expect(getir).toHaveBeenCalled();
    }
  });

  it('EN + TR: başlık · alt satır · DŌJŌ LIVE / CANLI (iOS 163); dokunuş → games, his light', async () => {
    useArena.setState({ ev: { available: true, serverNow: '2026-10-09T20:00:00Z' } as never, bayatsaGetir: jest.fn() });
    let t = await ciz(<OyunModulleriKarti />);
    expect(metinler(t)).toEqual(expect.arrayContaining(['GAME MODULES', 'The Dōjō is open. Train the reflex, keep the discipline.', 'DŌJŌ LIVE']));
    await bas(t, 'activity-oyun-modulleri');
    expect(mockGit).toHaveBeenCalledWith('games');
    expect(mockFx).toEqual(['his:light']);
    await dil('tr');
    t = await ciz(<OyunModulleriKarti />);
    expect(metinler(t)).toEqual(expect.arrayContaining(['OYUN MODÜLLERİ', 'DŌJŌ açık. Refleksi çalıştır, disiplini koru.', 'DŌJŌ CANLI']));
  });
});
