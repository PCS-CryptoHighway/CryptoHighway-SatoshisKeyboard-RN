/**
 * A-24 · PACKS ekranı: gerçek bileşen ağacı + gerçek depo (enjekte istemci).
 * Ölçülen: dürüst hâller (kapalı modül · OFFLINE), kart (para seçici · ücret
 * satırı · ODDS · toplam uyarısı), ÖNCE ONAY (diyalogdan önce POST yok),
 * sandık (550 ms tek atış · sunucu bekleniyor · hareketi azalt), sonuç kartı
 * (nadirlik · ödül · makbuz), geri alım (çift dokunuş tek istek · iade
 * makbuzu · süresi dolunca düğme yok), 409 → kartta tek satır, defter (boş
 * hâl kapısı · roll/nonce), "Store bundles ›" → kabuğun `packs` yolu,
 * bakiye sorgularının tazelenmesi.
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
import { SkPaketlerKoku } from '../SkPaketlerKoku';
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

const HAZIR: Cevaplar = {
  'GET /sk/packs': () => ({ data: PAKETLER }),
  'GET /sk/packs/openings': () => ({ data: [] }),
};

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
    expect(metinler(r)).toContain('OPEN · 1,200 gold');
    await bas(r, 'sk-paket-para-scroll-h2o');
    expect(metin(r, 'sk-paket-ucret-scroll')).toBe('+ chain fee 0.20 H2O · sell-back at opening 25.50 H2O');
    expect(metinler(r)).toContain('OPEN · 30 H2O');
    expect(id(r, 'sk-paket-para-scroll-h2o').props.accessibilityState).toEqual({ selected: true });
    // Ücreti/geri alımı olmayan paket: oran metni (iOS `ucretSatiri`).
    expect(metin(r, 'sk-paket-ucret-cosmetic')).toBe('sell-back 85% at opening');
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
    expect(metinler(r)).toContain('SELL BACK 85% · 1,020 gold');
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

describe('defter ve mağaza satırı', () => {
  it('boş defter: dört parça + kapı', async () => {
    const { r } = await kur(HAZIR);
    expect(varMi(r, 'sk-paket-defter-bos')).toBe(true);
    expect(metinler(r)).toEqual(
      expect.arrayContaining(['RECENT OPENINGS', 'No openings yet', 'Your openings appear here with their roll and nonce.', 'How rolls are checked ›']),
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
