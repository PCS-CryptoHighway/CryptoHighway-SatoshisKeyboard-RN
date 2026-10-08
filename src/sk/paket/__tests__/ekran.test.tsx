/**
 * A-24 · PACKS ekranı: gerçek bileşen ağacı + gerçek depo (enjekte istemci).
 * Ölçülen: dürüst hâller (kapalı modül · OFFLINE), kart (para seçici · ücret
 * satırı · ODDS · toplam uyarısı), ÖNCE ONAY (diyalogdan önce POST yok),
 * sandık (550 ms tek atış · sunucu bekleniyor · hareketi azalt), sonuç kartı
 * (nadirlik · ödül · makbuz), geri alım (çift dokunuş tek istek · iade
 * makbuzu · süresi dolunca düğme yok), 409 → kartta tek satır, defter (boş
 * hâl kapısı · roll/nonce), "Store bundles ›" → kabuğun `packs` yolu,
 * bakiye sorgularının tazelenmesi. KARAR 55 (iOS d57474b2): KEYS sütunu katalog
 * güdümlü · yetmeyen bakiyede OPEN basılmadan kapalı + tek satır (keysEarnable
 * iki hâl) · yeni ret kodları kendi satırı · hediye Cosmetic paketi.
 */
jest.mock('@env', () => ({ API_URL: undefined }), { virtual: true });
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
let mockAzalt = false;
jest.mock('react-native-reanimated', () => ({
  ...require('react-native-reanimated/mock'),
  makeMutable: (v: unknown) => ({ value: v }),
  // Resmi sahtede yok ("ADD ME IF NEEDED"); sistem ayarını test seçer.
  useReducedMotion: () => mockAzalt,
}));
let mockGold: { availableQuantity: number } | undefined = { availableQuantity: 1500 };
jest.mock('../../../hook/inventory/inventory.hook', () => ({
  useUserItem: () => ({ data: mockGold }),
}));
const mockCuzdanBagla = jest.fn();
jest.mock('../../uyanis/servis/servisler', () => ({
  servisler: { cuzdanBagla: (...a: unknown[]) => mockCuzdanBagla(...a) },
}));
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ navigate: mockNavigate, goBack: jest.fn() }),
}));

import React from 'react';
import { Alert, type AlertButton } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../../../store/authStore';
import { PaketDeposuKapsami } from '../ortak';
import { SkPaketlerKoku, sandikAdi } from '../SkPaketlerKoku';
import { paketDeposuKur, type IstemciCevabi, type Yontem } from '../servis';
import { SANDIK_SURESI_MS } from '../SkSandik';

const SIMDI = Date.parse('2026-10-01T10:00:10.000Z');
const PAKETLER = [
  {
    id: 'scroll',
    name: 'Scroll Pack',
    blurb: 'Copy and Boost scrolls.',
    price: { gold: 1200, h2o: 3000 },
    chainFee: { gold: 1, h2o: 20 },
    buyback: { gold: 1020, h2o: 2550 },
    odds: [
      { id: 's1', label: 'Two scrolls', weightBps: 7000, rarity: 'common' },
      { id: 's2', label: 'Three scrolls', weightBps: 3000, rarity: 'rare' },
    ],
  },
  {
    id: 'cosmetic',
    name: 'Cosmetic Pack',
    blurb: 'One cosmetic.',
    price: { gold: 2000 },
    odds: [{ id: 'c1', label: 'Keycaps', weightBps: 9000, rarity: 'epic' }],
  },
];
const ACILIS = (id: string, fazla: Record<string, unknown> = {}) => ({
  id,
  packId: 'scroll',
  currency: 'gold',
  price: 1200,
  chainFee: 1,
  oddsId: 's2',
  rarity: 'rare',
  reward: { type: 'scrolls', copy: 2, boost: 1 },
  roll: { nonce: 7, bps: 4321, seedHash: 'h', clientSeed: 'c', serverSeed: null },
  cosmeticRoll: null,
  buybackUntil: '2026-10-01T10:01:00.000Z',
  buybackAmount: 1020,
  soldBackAt: null,
  createdAt: '2026-10-01T10:00:00.000Z',
  ...fazla,
});

type Cagri = { yol: string; yontem: Yontem; govde?: unknown };
type Cevaplar = Record<string, (c: Cagri) => IstemciCevabi | Promise<IstemciCevabi>>;

let son: ReactTestRenderer.ReactTestRenderer | undefined;
let qc: QueryClient;

const kur = async (cevaplar: Cevaplar, ortam: { adres?: boolean } = {}) => {
  const cagrilar: Cagri[] = [];
  let n = 0;
  const depo = paketDeposuKur({
    istemci: async (yol, yontem, govde) => {
      cagrilar.push({ yol, yontem, govde });
      const f = cevaplar[`${yontem} ${yol}`];
      if (!f) throw new Error(`beklenmeyen çağrı: ${yontem} ${yol}`);
      return f({ yol, yontem, govde });
    },
    adresVar: () => ortam.adres ?? true,
    oturumVar: () => true,
    kimlikUret: () => `rn-test-${++n}`,
  });
  qc = new QueryClient();
  jest.spyOn(qc, 'invalidateQueries');
  await act(async () => {
    son = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <PaketDeposuKapsami value={depo}>
          <SkPaketlerKoku />
        </PaketDeposuKapsami>
      </QueryClientProvider>,
    );
  });
  return { r: son!, cagrilar, depo };
};

const metinler = (r: ReactTestRenderer.ReactTestRenderer): string[] =>
  r.root.findAll(n => (n.type as unknown) === 'Text').map(n => [n.props.children].flat().join(''));
const id = (r: ReactTestRenderer.ReactTestRenderer, testID: string) => r.root.findAll(n => n.props.testID === testID && typeof n.type !== 'string')[0] ?? r.root.findByProps({ testID });
const varMi = (r: ReactTestRenderer.ReactTestRenderer, testID: string) => r.root.findAll(n => n.props.testID === testID).length > 0;
const metin = (r: ReactTestRenderer.ReactTestRenderer, testID: string) => [id(r, testID).props.children].flat().join('');
const bas = async (r: ReactTestRenderer.ReactTestRenderer, testID: string) => {
  await act(async () => {
    id(r, testID).props.onPress();
  });
};

const CUZDAN = { connected: true, balances: { usdCents: 0, gold: 1500, h2oCenti: 450, keyUnits: 0 }, keysEarnable: false };
const HAZIR: Cevaplar = {
  'GET /sk/packs': () => ({ data: PAKETLER }),
  'GET /sk/wallet': () => ({ data: CUZDAN }),
  'GET /sk/packs/openings': () => ({ data: [] }),
};

// Server `paketKatalogu(hediye, keysAcik=true)` biçimi: üç para kaydında da `keys` (keyUnits).
const KEYSLI = PAKETLER.map(p =>
  p.id === 'scroll'
    ? {
        ...p,
        price: { ...p.price, keys: 150_000_000 },
        chainFee: { ...p.chainFee, keys: 1_000_000 },
        buyback: { ...p.buyback, keys: 127_000_000 },
        gift: null,
      }
    : p,
);
const HEDIYELI = (available: boolean) =>
  PAKETLER.map(p => (p.id === 'cosmetic' ? { ...p, gift: { available, valueGold: 200, buyback: 170 } } : { ...p, gift: null }));

let alert: jest.SpyInstance;
beforeEach(() => {
  jest.useFakeTimers({ now: SIMDI });
  mockAzalt = false;
  mockGold = { availableQuantity: 1500 };
  mockNavigate.mockClear();
  useAuthStore.setState({ user: { uid: 'u1' } as never });
  alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
  alert.mockRestore();
  jest.useRealTimers();
});

/** Diyaloğun düğmesine basar (Android `Alert.alert` üçüncü argüman). */
const diyalogBas = async (metinIle: string) => {
  const dugmeler = alert.mock.calls.at(-1)![2] as AlertButton[];
  const d = dugmeler.find(b => b.text?.startsWith(metinIle))!;
  await act(async () => {
    d.onPress?.();
  });
};

describe('dürüst hâller', () => {
  it('bayrak kapalı (404) → tek satır, kart yok, defter yok; bakiye envanterden', async () => {
    const { r } = await kur({ 'GET /sk/packs': () => ({ error: { status: 404 } }) });
    expect(metin(r, 'sk-paket-durum')).toBe('Packs are not open on this server yet.');
    expect(varMi(r, 'sk-paket-scroll')).toBe(false);
    expect(varMi(r, 'sk-paket-defter')).toBe(false);
    expect(metin(r, 'sk-paket-bakiye')).toBe('Balance: 1,500 gold');
  });
  it('adres yok → OFFLINE; bakiye bilinmiyorsa "—"', async () => {
    mockGold = undefined;
    const { r, cagrilar } = await kur({}, { adres: false });
    expect(metin(r, 'sk-paket-durum')).toBe('OFFLINE — packs open when the server is reachable.');
    expect(metin(r, 'sk-paket-bakiye')).toBe('Balance: —');
    expect(cagrilar).toHaveLength(0);
  });
  it('hazır ama liste boş → "No packs on this server."', async () => {
    const { r } = await kur({ 'GET /sk/packs': () => ({ data: [] }), 'GET /sk/packs/openings': () => ({ data: [] }) });
    expect(metin(r, 'sk-paket-durum')).toBe('No packs on this server.');
  });
});

describe('kart', () => {
  it('ODDS yalnız sunucunun bps\'inden; toplam 100 değilse söyler', async () => {
    const { r } = await kur(HAZIR);
    const m = metinler(r);
    expect(m).toEqual(expect.arrayContaining(['Scroll Pack', 'Two scrolls', '70%', 'Three scrolls', '30%', 'Keycaps', '90%']));
    expect(varMi(r, 'sk-paket-oran-eksik-scroll')).toBe(false);
    expect(metin(r, 'sk-paket-oran-eksik-cosmetic')).toBe('Odds from the server do not add up to 100%.');
  });
  it('para seçici: fiyatı olan paralar; seçim OPEN ve ücret satırını değiştirir', async () => {
    const { r } = await kur(HAZIR);
    expect(varMi(r, 'sk-paket-para-cosmetic-h2o')).toBe(false);
    expect(metin(r, 'sk-paket-ucret-scroll')).toBe('+ chain fee 1 gold · sell-back at opening 1,020 gold');
    expect(metinler(r)).toContain('OPEN · 1,200 GOLD');
    await bas(r, 'sk-paket-para-scroll-h2o');
    expect(metin(r, 'sk-paket-ucret-scroll')).toBe('+ chain fee 0.20 H2O · sell-back at opening 25.50 H2O');
    expect(metinler(r)).toContain('OPEN · 30 H2O');
    expect(id(r, 'sk-paket-para-scroll-h2o').props.accessibilityState).toEqual({ selected: true });
    // Ücreti/geri alımı olmayan paket: oran metni (iOS `ucretSatiri`).
    expect(metin(r, 'sk-paket-ucret-cosmetic')).toBe('sell-back 85% at opening');
  });
});

// RN Blok 108 (iOS 6ac74826 `SKPaketDTO.aciklama` · Server Blok 101 de2e0ec7): kartın açıklaması
// seçili dilde `sk.paket.blurb.<id>`; DTO `blurb`u yalnız EN'dir — yalnız kataloğun tanımadığı kimlikte yedek.
describe('kart açıklaması — sk.paket.blurb.<id>', () => {
  const i18n = jest.requireMock('i18next') as { language: string };
  const GELECEK = { id: 'gelecek', name: 'Future Pack', blurb: 'Server-only blurb.', price: { gold: 100 }, odds: [{ id: 'g1', label: 'One', weightBps: 10000, rarity: 'common' }] };
  const UCLU: Cevaplar = { ...HAZIR, 'GET /sk/packs': () => ({ data: [...PAKETLER, GELECEK] }) };
  afterEach(() => {
    i18n.language = 'en';
  });
  it('EN: katalog metni, DTO blurb\'u değil; tanınmayan kimlik DTO blurb\'u', async () => {
    const { r } = await kur(UCLU);
    const m = metinler(r);
    expect(m).toEqual(expect.arrayContaining([
      'Quantum Reforge materials: Copy Scrolls and Boost Scrolls.',
      'Keycaps, animations, badges, frames and profile pictures.',
      'Server-only blurb.',
    ]));
    expect(m).not.toContain('Copy and Boost scrolls.');
    expect(m).not.toContain('One cosmetic.');
  });
  it('TR: seçili dilde katalog metni; İngilizce blurb basılmaz', async () => {
    i18n.language = 'tr';
    const { r } = await kur(UCLU);
    const m = metinler(r);
    expect(m).toEqual(expect.arrayContaining([
      'Quantum Reforge malzemeleri: Copy Scroll ve Boost Scroll.',
      'Klavye görünümleri, animasyonlar, rozetler, çerçeveler ve profil resimleri.',
      'Server-only blurb.',
    ]));
    expect(m).not.toContain('Copy and Boost scrolls.');
    expect(m).not.toContain('One cosmetic.');
  });
});

// RN Blok 120 (Server Blok 113 b59befa4 · DERSLER KARAR 82 · iOS Blok 117 `SKPaketDTO.ad` / `SKPaketOranDTO.etiket`):
// paket adı `sk.paket.ad.<id>`, oran etiketi `sk.paket.oran.<paket>.<oran>`; DTO `name`/`label` EN kod adıdır —
// yalnız kataloğun tanımadığı kimlikte yedek.
describe('paket adı + oran etiketi — sk.paket.ad / sk.paket.oran', () => {
  const i18n = jest.requireMock('i18next') as { language: string };
  const KATALOG = [
    {
      ...PAKETLER[0],
      odds: [
        { id: 'copy-1', label: '1 Copy Scroll', weightBps: 6000, rarity: 'common' },
        { id: 'boost-5', label: '5 Boost Scrolls', weightBps: 4000, rarity: 'rare' },
      ],
    },
    { ...PAKETLER[1], odds: [{ id: 'relic', label: 'Relic cosmetic', weightBps: 10000, rarity: 'relic' }] },
    { id: 'gelecek', name: 'Future Pack', blurb: 'b', price: { gold: 100 }, odds: [{ id: 'g1', label: 'One', weightBps: 10000, rarity: 'common' }] },
  ];
  const ADLI: Cevaplar = { ...HAZIR, 'GET /sk/packs': () => ({ data: KATALOG }) };
  afterEach(() => {
    i18n.language = 'en';
  });
  it('EN: katalog adı = DTO adı; tanınmayan kimlik ve oran DTO metni', async () => {
    const { r } = await kur(ADLI);
    expect(metinler(r)).toEqual(expect.arrayContaining(['Scroll Pack', 'Cosmetic Pack', 'Future Pack', '1 Copy Scroll', '5 Boost Scrolls', 'Relic cosmetic', 'One']));
  });
  it('TR: kart başlığı ve oran satırı seçili dilde; İngilizce ad basılmaz', async () => {
    i18n.language = 'tr';
    const { r } = await kur(ADLI);
    const m = metinler(r);
    expect(m).toEqual(expect.arrayContaining(['Scroll Paketi', 'Kozmetik Paketi', 'Future Pack', '1 Copy Scroll', '5 Boost Scroll', 'Kalıntı kozmetik', 'One']));
    for (const en of ['Scroll Pack', 'Cosmetic Pack', '5 Boost Scrolls', 'Relic cosmetic']) expect(m).not.toContain(en);
    expect(id(r, 'sk-paket-oran-cosmetic-relic').props.accessibilityLabel).toMatch(/^Kalıntı kozmetik /);
  });
  it('TR: onay penceresinin ilk satırı ve sandık başlığı paketin TR adı', async () => {
    i18n.language = 'tr';
    const { r } = await kur(ADLI);
    await bas(r, 'sk-paket-ac-scroll');
    expect(String(alert.mock.calls[0][1]).split('\n')[0]).toBe('Scroll Paketi');
    const istek = { paket: KATALOG[1] as never, para: 'gold' as const };
    expect(sandikAdi({ istek })).toBe('Kozmetik Paketi');
    expect(sandikAdi({ istek: { ...istek, hediye: true } })).toBe('Kozmetik Paketi · HEDİYE');
  });
});

describe('önce onay → sandık → sonuç', () => {
  const ACILAN: Cevaplar = {
    ...HAZIR,
    'POST /sk/packs/open': c => ({
      data: {
        opening: ACILIS((c.govde as { openingId: string }).openingId),
        balances: { usdCents: 0, gold: 299, h2oCenti: 450 },
      },
    }),
  };

  it('OPEN harcamaz: diyalog fiyat + ücret + bakiye söyler; Vazgeç hiçbir şey göndermez', async () => {
    const { r, cagrilar } = await kur(ACILAN);
    await bas(r, 'sk-paket-ac-scroll');
    expect(alert).toHaveBeenCalledTimes(1);
    const [baslik, mesaj, dugmeler] = alert.mock.calls[0];
    expect(baslik).toBe('Open this pack?');
    expect(mesaj).toBe(
      ['Scroll Pack', 'Price: 1,200 gold + 1 gold chain fee', 'Balance: 1,500 gold',
        'You can sell the item back for 85% right after opening.'].join('\n'),
    );
    expect((dugmeler as AlertButton[]).map(b => b.text)).toEqual(['Cancel', 'Open · 1,200 gold']);
    expect(cagrilar.filter(c => c.yontem === 'POST')).toHaveLength(0);
    await diyalogBas('Cancel');
    expect(cagrilar.filter(c => c.yontem === 'POST')).toHaveLength(0);
    expect(varMi(r, 'sk-paket-sandik')).toBe(false);
  });

  it('Aç: tek POST; sonuç sarsıntı BİTİNCE açılır; makbuz; bakiye sorguları tazelenir', async () => {
    const { r, cagrilar } = await kur(ACILAN);
    await bas(r, 'sk-paket-ac-scroll');
    await diyalogBas('Open');
    expect(cagrilar.filter(c => c.yontem === 'POST')).toEqual([
      { yol: '/sk/packs/open', yontem: 'POST', govde: { openingId: 'rn-test-1', packId: 'scroll', currency: 'gold' } },
    ]);
    // Cevap geldi ama 550 ms dolmadı: sonuç henüz yok, sandık var.
    expect(varMi(r, 'sk-paket-sandik-kutu')).toBe(true);
    expect(varMi(r, 'sk-paket-sonuc')).toBe(false);
    await act(async () => {
      jest.advanceTimersByTime(SANDIK_SURESI_MS);
    });
    expect(metin(r, 'sk-paket-sonuc-nadirlik')).toBe('Rare');
    expect(metin(r, 'sk-paket-sonuc-ad')).toBe('2 Copy Scrolls + 1 Boost Scroll');
    expect(metin(r, 'sk-paket-makbuz')).toBe('Paid 1,200 gold');
    const anahtarlar = (qc.invalidateQueries as jest.Mock).mock.calls.map(c => c[0].queryKey);
    expect(anahtarlar).toEqual([['wallet', 'u1'], ['user-item-by-code', 'u1'], ['user-items', 'u1']]);
    // Sunucu bakiyesi H2O'yu artık biliyor → başlıkta görünür.
    expect(metin(r, 'sk-paket-bakiye')).toBe('Balance: 1,500 gold · 4.50 H2O');
    // Defter en üstte yeni satır.
    expect(metinler(r)).toEqual(expect.arrayContaining(['2 Copy · 1 Boost', 'roll 4321 · nonce 7']));
  });

  it('cevap gecikirse sandık durur ve "sunucu bekleniyor" yazar; cevap gelince açılır', async () => {
    let bitir!: (c: IstemciCevabi) => void;
    const { r } = await kur({ ...HAZIR, 'POST /sk/packs/open': () => new Promise(res => (bitir = res)) });
    await bas(r, 'sk-paket-ac-scroll');
    await diyalogBas('Open');
    await act(async () => {
      jest.advanceTimersByTime(SANDIK_SURESI_MS);
    });
    expect(metin(r, 'sk-paket-bekliyor')).toBe('Waiting for the server…');
    await act(async () => {
      bitir({ data: { opening: ACILIS('rn-test-1') } });
    });
    expect(varMi(r, 'sk-paket-sonuc')).toBe(true);
    expect(varMi(r, 'sk-paket-bekliyor')).toBe(false);
  });

  it('hareketi azalt: bekleme yok, sonuç cevapla birlikte', async () => {
    mockAzalt = true;
    const { r } = await kur(ACILAN);
    await bas(r, 'sk-paket-ac-scroll');
    await diyalogBas('Open');
    await act(async () => {
      jest.advanceTimersByTime(0);
    });
    expect(varMi(r, 'sk-paket-sonuc')).toBe(true);
  });

  it('409 yetersiz gold → sandık kapanır, kartta tek satır; para değişince satır düşer', async () => {
    const { r } = await kur({ ...HAZIR, 'POST /sk/packs/open': () => ({ error: { status: 409, code: 'INSUFFICIENT_GOLD' } }) });
    await bas(r, 'sk-paket-ac-scroll');
    await diyalogBas('Open');
    expect(varMi(r, 'sk-paket-sandik')).toBe(false);
    expect(metin(r, 'sk-paket-hata-scroll')).toBe('Not enough gold for this pack.');
    await bas(r, 'sk-paket-para-scroll-h2o');
    expect(varMi(r, 'sk-paket-hata-scroll')).toBe(false);
  });

  it('KARAR 36: 409 ACCOUNT_REQUIRED → Apple/Google sheet (e-posta yok); bağlanınca bakiye + paketler yeniden okunur, açılış TEKRARLANMAZ', async () => {
    mockCuzdanBagla.mockReset().mockResolvedValue({});
    const { r, cagrilar } = await kur({ ...HAZIR, 'POST /sk/packs/open': () => ({ error: { status: 409, code: 'ACCOUNT_REQUIRED' } }) });
    const sheetAcik = () => r.root.findAll(n => n.props.testID === 'sk-hesap-bagla').length > 0;
    expect(sheetAcik()).toBe(false);
    await bas(r, 'sk-paket-ac-scroll');
    await diyalogBas('Open');
    expect(varMi(r, 'sk-paket-sandik')).toBe(false);
    expect(varMi(r, 'sk-paket-hata-scroll')).toBe(true);
    expect(sheetAcik()).toBe(true);
    expect(varMi(r, 'sk-hesap-bagla-google')).toBe(true);
    expect(metinler(r).filter(m => /mail|e-posta/i.test(m))).toEqual([]);
    const acilisSayisi = () => cagrilar.filter(c => c.yontem === 'POST' && c.yol === '/sk/packs/open').length;
    const listeSayisi = () => cagrilar.filter(c => c.yontem === 'GET' && c.yol === '/sk/packs').length;
    const onceListe = listeSayisi();
    await bas(r, 'sk-hesap-bagla-google');
    expect(mockCuzdanBagla).toHaveBeenCalledWith('GOOGLE');
    expect(sheetAcik()).toBe(false);
    expect(varMi(r, 'sk-paket-hata-scroll')).toBe(false);
    expect(qc.invalidateQueries).toHaveBeenCalled();
    expect(listeSayisi()).toBeGreaterThan(onceListe);
    expect(acilisSayisi()).toBe(1);
  });

  it('başka 409 (yetersiz gold) sheet AÇMAZ', async () => {
    const { r } = await kur({ ...HAZIR, 'POST /sk/packs/open': () => ({ error: { status: 409, code: 'INSUFFICIENT_GOLD' } }) });
    await bas(r, 'sk-paket-ac-scroll');
    await diyalogBas('Open');
    expect(r.root.findAll(n => n.props.testID === 'sk-hesap-bagla')).toHaveLength(0);
  });

  it('KEEP sandığı kapatır', async () => {
    const { r } = await kur(ACILAN);
    await bas(r, 'sk-paket-ac-scroll');
    await diyalogBas('Open');
    await act(async () => {
      jest.advanceTimersByTime(SANDIK_SURESI_MS);
    });
    await bas(r, 'sk-paket-tut');
    expect(varMi(r, 'sk-paket-sandik')).toBe(false);
  });
});

describe('geri alım', () => {
  const ac = async (cevaplar: Cevaplar) => {
    const k = await kur(cevaplar);
    await bas(k.r, 'sk-paket-ac-scroll');
    await diyalogBas('Open');
    await act(async () => {
      jest.advanceTimersByTime(SANDIK_SURESI_MS);
    });
    return k;
  };

  it('SELL BACK: çift dokunuş tek istek; iade makbuzu; düğme CLOSE olur, geri sat kalkar', async () => {
    let bitir!: (c: IstemciCevabi) => void;
    const { r, cagrilar } = await ac({
      ...HAZIR,
      'POST /sk/packs/open': () => ({ data: { opening: ACILIS('rn-test-1') } }),
      'POST /sk/packs/rn-test-1/sell-back': () => new Promise(res => (bitir = res)),
    });
    expect(metinler(r)).toContain('SELL BACK 85% · 1,020 GOLD');
    await bas(r, 'sk-paket-geri-sat');
    await bas(r, 'sk-paket-geri-sat');
    expect(cagrilar.filter(c => c.yol.endsWith('/sell-back'))).toHaveLength(1);
    await act(async () => {
      bitir({ data: { refund: 1020, currency: 'gold', balances: { gold: 2520 } } });
    });
    expect(metin(r, 'sk-paket-iade')).toBe('Sold back for 1,020 gold');
    expect(varMi(r, 'sk-paket-geri-sat')).toBe(false);
    expect(metinler(r)).toContain('CLOSE');
  });

  it('409 BUYBACK_CLOSED → tek satır, geri sat düğmesi kalkar', async () => {
    const { r } = await ac({
      ...HAZIR,
      'POST /sk/packs/open': () => ({ data: { opening: ACILIS('rn-test-1') } }),
      'POST /sk/packs/rn-test-1/sell-back': () => ({ error: { status: 409, code: 'BUYBACK_CLOSED' } }),
    });
    await bas(r, 'sk-paket-geri-sat');
    expect(metin(r, 'sk-paket-sonuc-hata')).toBe('This item can no longer be sold back.');
    expect(varMi(r, 'sk-paket-geri-sat')).toBe(false);
  });

  it('sunucunun süresi dolmuşsa düğme hiç çizilmez (geri sayım yok)', async () => {
    const { r } = await ac({
      ...HAZIR,
      'POST /sk/packs/open': () => ({ data: { opening: ACILIS('rn-test-1', { buybackUntil: '2026-10-01T10:00:05.000Z' }) } }),
    });
    expect(varMi(r, 'sk-paket-sonuc')).toBe(true);
    expect(varMi(r, 'sk-paket-geri-sat')).toBe(false);
  });
});

describe('KEYS sütunu — katalog güdümlü (KARAR 55 c)', () => {
  it('katalog `keys` VERMEZ → sütun YOK (2 para), başlıkta KEYS bakiyesi yok', async () => {
    const { r } = await kur(HAZIR);
    expect(varMi(r, 'sk-paket-para-scroll-gold')).toBe(true);
    expect(varMi(r, 'sk-paket-para-scroll-h2o')).toBe(true);
    expect(varMi(r, 'sk-paket-para-scroll-keys')).toBe(false);
    expect(metin(r, 'sk-paket-bakiye')).toBe('Balance: 1,500 gold · 4.50 H2O');
  });

  it('katalog `keys` VERİR → üçüncü sütun; fiyat/ücret/geri alım KEYS biçimiyle; başlıkta KEYS bakiyesi', async () => {
    const { r } = await kur({ ...HAZIR, 'GET /sk/packs': () => ({ data: KEYSLI }), 'GET /sk/wallet': () => ({ data: { ...CUZDAN, balances: { ...CUZDAN.balances, keyUnits: 300_000_000 }, keysEarnable: true } }) });
    expect(varMi(r, 'sk-paket-para-scroll-keys')).toBe(true);
    expect(varMi(r, 'sk-paket-para-cosmetic-keys')).toBe(false);
    expect(metinler(r)).toContain('1.5000 KEYS');
    expect(metin(r, 'sk-paket-bakiye')).toBe('Balance: 1,500 gold · 4.50 H2O · 3.0000 KEYS');
    await bas(r, 'sk-paket-para-scroll-keys');
    expect(metinler(r)).toContain('OPEN · 1.5000 KEYS');
    expect(metin(r, 'sk-paket-ucret-scroll')).toBe('+ chain fee 0.0100 KEYS · sell-back at opening 1.2700 KEYS');
    // Yeterli KEYS: düğme açık, satır yok.
    expect(id(r, 'sk-paket-ac-scroll').props.disabled).toBe(false);
    expect(varMi(r, 'sk-paket-yetmiyor-scroll')).toBe(false);
  });

  it('0 KEYS + keysEarnable true → OPEN basılmadan KAPALI + tek satır (bedel · bakiye · kazanılır cümlesi)', async () => {
    const { r } = await kur({ ...HAZIR, 'GET /sk/packs': () => ({ data: KEYSLI }), 'GET /sk/wallet': () => ({ data: { ...CUZDAN, keysEarnable: true } }) });
    await bas(r, 'sk-paket-para-scroll-keys');
    expect(id(r, 'sk-paket-ac-scroll').props.disabled).toBe(true);
    expect(id(r, 'sk-paket-ac-scroll').props.accessibilityState).toEqual({ disabled: true });
    expect(metin(r, 'sk-paket-yetmiyor-scroll')).toBe(
      'Price: 1.5000 KEYS + 0.0100 KEYS chain fee · Balance: 0.0000 KEYS · ' +
        'KEYS are earned only from Craft ranking at the daily cutoff; they can’t be bought.',
    );
    // Gold'a dönünce (envanter 1 500 ≥ 1 201) düğme açılır, satır düşer.
    await bas(r, 'sk-paket-para-scroll-gold');
    expect(id(r, 'sk-paket-ac-scroll').props.disabled).toBe(false);
    expect(varMi(r, 'sk-paket-yetmiyor-scroll')).toBe(false);
  });

  it('0 KEYS + keysEarnable false → kaynak satırı "henüz ödemiyor" hâli', async () => {
    const { r } = await kur({ ...HAZIR, 'GET /sk/packs': () => ({ data: KEYSLI }) });
    await bas(r, 'sk-paket-para-scroll-keys');
    expect(metin(r, 'sk-paket-yetmiyor-scroll')).toBe(
      'Price: 1.5000 KEYS + 0.0100 KEYS chain fee · Balance: 0.0000 KEYS · ' +
        'Craft ranking doesn’t pay KEYS yet; KEYS can’t be bought.',
    );
  });

  it('yetmeyen gold da basılmadan kapalı; KEYS dışında kaynak cümlesi yok', async () => {
    mockGold = { availableQuantity: 100 };
    const { r } = await kur(HAZIR);
    expect(id(r, 'sk-paket-ac-scroll').props.disabled).toBe(true);
    expect(metin(r, 'sk-paket-yetmiyor-scroll')).toBe('Price: 1,200 gold + 1 gold chain fee · Balance: 100 gold');
  });

  it('bakiye BİLİNMİYORSA düğme açık kalır (sunucu son sözü söyler)', async () => {
    mockGold = undefined;
    const { r } = await kur({ ...HAZIR, 'GET /sk/wallet': () => ({ error: { status: 500 } }) });
    expect(id(r, 'sk-paket-ac-scroll').props.disabled).toBe(false);
    expect(varMi(r, 'sk-paket-yetmiyor-scroll')).toBe(false);
  });
});

describe('yeni ret kodları — "Sunucuya ulaşılamadı"ya DÜŞMEZ, kendi satırı', () => {
  const ac = async (cevaplar: Cevaplar, kart: string, para?: string) => {
    const k = await kur(cevaplar);
    if (para) await bas(k.r, `sk-paket-para-${kart}-${para}`);
    await bas(k.r, `sk-paket-ac-${kart}`);
    await diyalogBas('Open');
    return k;
  };
  const AG = 'Server unreachable. Nothing was charged.';
  // Bakiye bilinmesin ki OPEN basılabilsin (sunucunun 409'u ölçülüyor).
  const BILINMEZ: Cevaplar = { 'GET /sk/wallet': () => ({ error: { status: 500 } }) };

  it('409 PACK_CURRENCY_CLOSED → sunucunun cümlesi; katalog yeniden okunur, KEYS sütunu kalkar, seçim gold\'a düşer', async () => {
    let liste = 0;
    const { r, cagrilar } = await ac({
      ...HAZIR,
      ...BILINMEZ,
      'GET /sk/packs': () => ({ data: ++liste === 1 ? KEYSLI : PAKETLER }),
      'POST /sk/packs/open': () => ({
        error: { status: 409, code: 'PACK_CURRENCY_CLOSED', message: 'KEYS can’t open packs yet. Craft ranking doesn’t pay KEYS yet; KEYS can’t be bought.' },
      }),
    }, 'scroll', 'keys');
    expect(metin(r, 'sk-paket-hata-scroll')).toBe('KEYS can’t open packs yet. Craft ranking doesn’t pay KEYS yet; KEYS can’t be bought.');
    expect(metin(r, 'sk-paket-hata-scroll')).not.toBe(AG);
    expect(cagrilar.filter(c => c.yontem === 'GET' && c.yol === '/sk/packs')).toHaveLength(2);
    expect(varMi(r, 'sk-paket-para-scroll-keys')).toBe(false);
    expect(metinler(r)).toContain('OPEN · 1,200 GOLD');
  });

  it('409 PACK_CURRENCY_CLOSED gövdesiz → istemci kopyası (önek + kazanılmaz satırı)', async () => {
    const { r } = await ac({
      ...HAZIR,
      ...BILINMEZ,
      'GET /sk/packs': () => ({ data: KEYSLI }),
      'POST /sk/packs/open': () => ({ error: { status: 409, code: 'PACK_CURRENCY_CLOSED' } }),
    }, 'scroll', 'keys');
    expect(metin(r, 'sk-paket-hata-scroll')).toBe('KEYS can’t open packs yet. Craft ranking doesn’t pay KEYS yet; KEYS can’t be bought.');
  });

  it.each([
    ['INSUFFICIENT_KEYS', 409, 'Not enough KEYS for this pack.'],
    ['GIFT_PACK_USED', 409, 'The gift pack is already open.'],
    ['GIFT_PACK_COSMETIC_ONLY', 400, 'The gift pack is a Cosmetic Pack.'],
  ])('%s (%i) → "%s"', async (code, status, beklenen) => {
    const { r } = await ac({
      ...HAZIR,
      ...BILINMEZ,
      'GET /sk/packs': () => ({ data: KEYSLI }),
      'POST /sk/packs/open': () => ({ error: { status, code } }),
    }, 'scroll', 'keys');
    expect(varMi(r, 'sk-paket-sandik')).toBe(false);
    expect(metin(r, 'sk-paket-hata-scroll')).toBe(beklenen);
    expect(metin(r, 'sk-paket-hata-scroll')).not.toBe(AG);
  });
});

describe('hediye Cosmetic paketi (S2-k · iOS I3)', () => {
  it('yalnız sunucu gift.available dediğinde çizilir (Scroll gift null; available false → yok)', async () => {
    const { r } = await kur({ ...HAZIR, 'GET /sk/packs': () => ({ data: HEDIYELI(true) }) });
    expect(varMi(r, 'sk-paket-hediye-cosmetic')).toBe(true);
    expect(metinler(r).filter(m => m === 'OPEN GIFT PACK')).toHaveLength(1);
    expect(varMi(r, 'sk-paket-hediye-scroll')).toBe(false);
    await act(async () => son?.unmount());
    const { r: r2 } = await kur({ ...HAZIR, 'GET /sk/packs': () => ({ data: HEDIYELI(false) }) });
    expect(varMi(r2, 'sk-paket-hediye-cosmetic')).toBe(false);
  });

  it('aynı onaydan geçer (fiyat/bakiye yok); Aç → gift:true; sandık "· GIFT", makbuz yok; geri alım sunucudan; düğme kalkar', async () => {
    let liste = 0;
    const { r, cagrilar } = await kur({
      ...HAZIR,
      'GET /sk/packs': () => ({ data: HEDIYELI(++liste === 1) }),
      'POST /sk/packs/open': c => ({
        data: {
          opening: ACILIS((c.govde as { openingId: string }).openingId, {
            packId: 'cosmetic', gift: true, price: 0, buybackAmount: 170,
            reward: { type: 'cosmetic', cosmeticId: 'k1', name: 'Neon Keycaps', kind: 'keycaps', rarity: 'epic', serial: 3, season: 1 },
            rarity: 'epic',
          }),
          balances: { usdCents: 0, gold: 1500, h2oCenti: 450, keyUnits: 0 },
        },
      }),
    });
    await bas(r, 'sk-paket-hediye-cosmetic');
    expect(alert).toHaveBeenCalledTimes(1);
    const [baslik, mesaj, dugmeler] = alert.mock.calls[0];
    expect(baslik).toBe('Open this pack?');
    expect(mesaj).toBe(['Cosmetic Pack', 'One Cosmetic Pack is free, once per account.',
      'You can sell the item back for 85% right after opening.'].join('\n'));
    expect((dugmeler as AlertButton[]).map(b => b.text)).toEqual(['Cancel', 'Open']);
    expect(cagrilar.filter(c => c.yontem === 'POST')).toHaveLength(0);
    await diyalogBas('Open');
    expect(cagrilar.filter(c => c.yontem === 'POST')).toEqual([
      { yol: '/sk/packs/open', yontem: 'POST', govde: { openingId: 'rn-test-1', packId: 'cosmetic', currency: 'gold', gift: true } },
    ]);
    await act(async () => {
      jest.advanceTimersByTime(SANDIK_SURESI_MS);
    });
    expect(metinler(r)).toContain('COSMETIC PACK · GIFT');
    expect(varMi(r, 'sk-paket-makbuz')).toBe(false);
    expect(metinler(r)).toContain('SELL BACK 85% · 170 GOLD');
    expect(cagrilar.filter(c => c.yontem === 'GET' && c.yol === '/sk/packs')).toHaveLength(2);
    expect(varMi(r, 'sk-paket-hediye-cosmetic')).toBe(false);
  });
});

describe('defter ve mağaza satırı', () => {
  it('boş defter: dört parça + kapı', async () => {
    const { r } = await kur(HAZIR);
    expect(varMi(r, 'sk-paket-defter-bos')).toBe(true);
    expect(metinler(r)).toEqual(
      expect.arrayContaining(['RECENT OPENINGS', 'NO OPENINGS YET', 'Your openings appear here with their roll and nonce.', 'How rolls are checked ›']),
    );
  });
  it('dolu defter: en çok 6 satır, kozmetik adı, geri satılan işaretli', async () => {
    const satirlar = Array.from({ length: 8 }, (_, i) => ACILIS(`rn-eski-000${i}`));
    satirlar[1] = ACILIS('rn-eski-0001', { reward: { type: 'cosmetic', name: 'Neon Keycaps', kind: 'keycaps' }, soldBackAt: '2026-10-01T10:00:20.000Z' });
    const { r } = await kur({ ...HAZIR, 'GET /sk/packs/openings': () => ({ data: satirlar }) });
    expect(r.root.findAll(n => typeof n.props.testID === 'string' && n.props.testID.startsWith('sk-paket-defter-rn-') && typeof n.type === 'string')).toHaveLength(6);
    expect(metinler(r)).toEqual(expect.arrayContaining(['Neon Keycaps', 'roll 4321 · nonce 7 · sold back']));
  });
  it('"Store bundles ›" kabuğun packs yoluna gider: A-16 mağazası SkMagazaVitrin { sekme: packs } (RN-2; boş kök değil)', async () => {
    const { r } = await kur(HAZIR);
    await bas(r, 'sk-paket-magaza');
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('SkMagazaVitrin', { sekme: 'packs' });
  });
});
