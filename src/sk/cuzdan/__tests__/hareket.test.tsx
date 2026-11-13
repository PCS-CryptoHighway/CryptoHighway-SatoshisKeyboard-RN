/**
 * Cüzdan geçmişi — KARAR 115 S4 (RN Blok 364). `/sk/wallet` `activity[]` (Server Blok 361)
 * RN'de çözülür ve CH Profile › Wallet ekranına M0 `frag.wallet` ACTIVITY bölümü çizilir.
 *
 * Ölçülen:
 *   S1 sözleşme: `cuzdanCoz` `activity` satırlarını add-only çözer (bakiye · keysEarnable aynen);
 *      alan yoksa/null → `activity` yok (eski Server = okunamadı); dizi değilse ya da tek bozuk
 *      satır → gövde düşer (uydurulmaz).
 *   S2 etiket: Server enum'unun görünür HER türü EN+TR etiket taşır (iz türleri taşımaz);
 *      bilinmeyen tür "Game activity" / «Oyun hareketi» — kaynağın adı, yer tutucu yok.
 *   S3 satır: işaret sayıyla (`+300 gold` · `-$0.42` · `+3x Copy Scroll` · H2O centi → H2O);
 *      zaman UTC; sayı biçimi dilde.
 *   S4 yüzey (iOS 363 `SKUyanisCuzdanHareketleri` hizası, onay 67 §L L2): CONNECTING… · sebebi
 *      ayrılmış hata (iOS `SKCuzdanHatasi.sinifla`: 401 · 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED
 *      → hesap cümlesi; 404 → «BU SUNUCUDA AÇIK DEĞİL» (orkestra D-2); ağ · 5xx · eski Server · oturum yok
 *      → OFFLINE) · boş hâl DÖRT parça (glif · başlık · sebep · kapı → ⓘ) · satırlar; başlık M0
 *      `frag.wallet` ACTIVITY etiketi (rol `etiket`, soluk); ⓘ `wallet.activity`; TR aynı yüzey.
 *   S5 BİR istek: üst çubuk ve kart aynı sorgu anahtarını okur → `/sk/wallet` bir kez.
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../../../../tools/jest/altSurec';

let mockDil: 'en' | 'tr' = 'en';
jest.mock('i18next', () => ({
  get language() {
    return mockDil;
  },
  exists: () => false,
  t: (k: string) => k,
}));
jest.mock('../../../services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
jest.mock('../../../hook/profile/profile.hook', () => ({ useProfile: () => ({}), useWallet: () => ({}) }));
jest.mock('../../../hook/inventory/inventory.hook', () => ({ useUserItem: () => ({}) }));
jest.mock('../../../hook/notification.hook', () => ({ useUnreadCount: () => ({}) }));
jest.mock('../../../providers/WebSocketProvider/WebSocketProvider', () => ({ useWebSocket: () => ({}) }));
let mockUid: string | undefined = 'u-1';
jest.mock('../../../store/authStore', () => ({
  useAuthStore: (sel: (s: unknown) => unknown) => sel({ user: mockUid ? { uid: mockUid } : null }),
}));
jest.mock('../../kabuk/his', () => ({ his: jest.fn() }));
jest.mock('../../bilgi/SkBilgiSayfasi', () => ({
  ...jest.requireActual('../../bilgi/SkBilgiSayfasi'),
  bilgiSayfasiAc: jest.fn(() => true),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { apiClient } from '../../../services/apiClient';
import { useFlagsStore } from '../../../store/flagsStore';
import { bilgiSayfasiAc } from '../../bilgi/SkBilgiSayfasi';
import { kardesKaynak, kosullu } from '../../../../tools/jest/kardesDepo';
import { cuzdanCoz, hareketCoz, type CuzdanHareketi } from '../../paket/sozlesme';
import { useUstBarOzeti } from '../../kabuk/ustBarOzeti';
import {
  TUR_ANAHTARI,
  hareketDurumu,
  hareketEtiketi,
  hataSebebi,
  hareketParcalari,
  hareketZamani,
} from '../hareket';
import { SkCuzdanHareketleri } from '../SkCuzdanHareketleri';
import en from '../dil/en.json';
import tr from '../dil/tr.json';

const get = apiClient.get as jest.Mock;

const satir = (o: Partial<CuzdanHareketi> = {}): CuzdanHareketi => ({
  kind: 'SK_STARTER_PACK',
  usdCents: 1_000_000,
  gold: 0,
  items: [],
  createdAt: '2026-10-16T05:12:33.000Z',
  ...o,
});

// ── Server kaynağı (filo env'i: `kardesKaynak('Server')`) ──────────────────
const KS = kardesKaynak('Server');
const serverOku = (yol: string): string | null => {
  try {
    return execFileSync('git', ['-C', KS.kok, 'show', `${KS.ref}:${yol}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return null;
  }
};
const yorumsuz = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const enumKaynagi = serverOku('src/features/memoryCore/economy.service.ts');
const filtreKaynagi = serverOku('src/features/sk-cuzdan/cuzdan.service.ts');
const serverVar = enumKaynagi !== null && filtreKaynagi !== null;
const turleriAyikla = (kaynak: string, baslangic: string): string[] => {
  const i = kaynak.indexOf(baslangic);
  if (i < 0) return [];
  const govde = yorumsuz(kaynak.slice(i, i + 16_000));
  return Array.from(govde.slice(0, govde.indexOf(';')).matchAll(/'([A-Z_0-9]+)'/g)).map(m => m[1]);
};
const ENUM = enumKaynagi ? turleriAyikla(enumKaynagi, 'export type EconomyMutationKind =').filter(t => t !== 'GAMEPLAY' && t !== 'SYSTEM') : [];
const DISI = filtreKaynagi ? turleriAyikla(filtreKaynagi, 'export const ETKINLIK_DISI_TURLERI') : [];
const GORUNUR = ENUM.filter(t => !DISI.includes(t));

// ── Yüzey ───────────────────────────────────────────────────────────────────
type Yanit = { data?: unknown; error?: { status?: number; message: string; code?: string } };
const sunucu = (yanit: Yanit | (() => Promise<Yanit>)) =>
  get.mockImplementation(async (yol: string) => (yol === '/sk/wallet' ? (typeof yanit === 'function' ? yanit() : yanit) : { error: { status: 404, message: 'yok' } }));

const ciz = async (govde: React.ReactElement, bekle = true) => {
  // gcTime ∞: react-query `Query.fetch` `finally` → `scheduleGc()` yanıt gelmeden silinen sorguya da
  // 5 dk'lık zamanlayıcı kurar (5.90 `query.ts`; "yanıt gelmeden" testi) → jest süit bitince ~300 sn
  // çıkamıyordu. ∞ = zamanlayıcı kurulmaz (`isValidTimeout`); `sok` → `qc.clear()` önbelleği zaten boşaltır.
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let kok: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    kok = ReactTestRenderer.create(<QueryClientProvider client={qc}>{govde}</QueryClientProvider>);
  });
  if (bekle) {
    await act(async () => {
      await new Promise(r => setTimeout(r, 0));
    });
  }
  return {
    kok: kok as ReactTestRenderer.ReactTestRenderer,
    sok: () => {
      act(() => kok?.unmount());
      qc.clear();
    },
  };
};
const metinler = (kok: ReactTestRenderer.ReactTestRenderer, testID: string): string[] =>
  kok.root.findAll(n => n.props.testID === testID && typeof n.type === 'string').map(n => {
    const topla = (c: unknown): string => (Array.isArray(c) ? c.map(topla).join('') : typeof c === 'string' ? c : '');
    return topla(n.props.children);
  });
const var_ = (kok: ReactTestRenderer.ReactTestRenderer, testID: string) => kok.root.findAll(n => n.props.testID === testID).length > 0;
/** `SkYazi`nın rolü (rol kuralı plan §0.3: aynı rol = aynı görünüm). */
const rolu = (kok: ReactTestRenderer.ReactTestRenderer, testID: string): unknown[] =>
  kok.root.findAll(n => n.props.testID === testID && typeof n.type !== 'string' && n.props.rol !== undefined).map(n => n.props.rol);

beforeEach(() => {
  get.mockReset();
  (bilgiSayfasiAc as jest.Mock).mockClear();
  mockUid = 'u-1';
  mockDil = 'en';
  useFlagsStore.setState({ kabuk: 'sk' } as never);
});

describe('S1 sözleşme: /sk/wallet activity add-only', () => {
  it('satırlar çözülür; bakiye ve keysEarnable aynen', () => {
    const c = cuzdanCoz({
      balances: { gold: 1, h2oCenti: 450 },
      keysEarnable: false,
      activity: [satir(), satir({ kind: 'LFA_HARVEST', usdCents: 42, items: [{ itemCode: 'H2O', quantity: -250 }] })],
    })!;
    expect(c.balances).toEqual({ gold: 1, h2oCenti: 450 });
    expect(c.keysEarnable).toBe(false);
    expect(c.activity).toHaveLength(2);
    expect(c.activity![1]).toEqual({
      kind: 'LFA_HARVEST',
      usdCents: 42,
      gold: 0,
      items: [{ itemCode: 'H2O', quantity: -250 }],
      createdAt: '2026-10-16T05:12:33.000Z',
    });
  });
  it('alan yoksa ya da null → activity yok (eski Server = okunamadı, boş liste uydurulmaz)', () => {
    expect(cuzdanCoz({ balances: { gold: 1 } })).toEqual({ balances: { gold: 1 } });
    expect(cuzdanCoz({ activity: null })).toEqual({});
    expect('activity' in cuzdanCoz({ balances: {} })!).toBe(false);
  });
  it('dizi değil ya da tek bozuk satır → gövde düşer', () => {
    expect(cuzdanCoz({ activity: 'yok' })).toBeUndefined();
    expect(cuzdanCoz({ activity: [satir(), { kind: 7 }] })).toBeUndefined();
    expect(hareketCoz({ kind: 'X', createdAt: 'dün' })).toBeUndefined();
    expect(hareketCoz({ kind: 'X', createdAt: '2026-10-16T05:12:33.000Z', usdCents: 1.5 })).toBeUndefined();
    expect(hareketCoz({ kind: 'X', createdAt: '2026-10-16T05:12:33.000Z', items: [{ itemCode: 'H2O' }] })).toBeUndefined();
  });
  it('eksik sayı alanı 0 sayılmaz: usdCents/gold yoksa 0 değil, satır defterde 0 taşır — Server her alanı gönderir', () => {
    expect(hareketCoz({ kind: 'X', createdAt: '2026-10-16T05:12:33.000Z', usdCents: 0, gold: 0, items: [] })).toEqual({
      kind: 'X',
      usdCents: 0,
      gold: 0,
      items: [],
      createdAt: '2026-10-16T05:12:33.000Z',
    });
    expect(hareketCoz({ kind: 'X', createdAt: '2026-10-16T05:12:33.000Z' })).toBeUndefined();
    // Her alan tek başına: biri varken öteki eksikse de satır düşer (biri 0 sayılmaz).
    expect(hareketCoz({ kind: 'X', createdAt: '2026-10-16T05:12:33.000Z', gold: 0, items: [] })).toBeUndefined();
    expect(hareketCoz({ kind: 'X', createdAt: '2026-10-16T05:12:33.000Z', usdCents: 0, items: [] })).toBeUndefined();
  });
});

describe('S2 etiket: kaynağın adı (KARAR 115 §4.3)', () => {
  const anahtarlar = (t: Record<string, string>) =>
    Object.keys(t)
      .filter(k => k.startsWith(TUR_ANAHTARI))
      .map(k => k.slice(TUR_ANAHTARI.length));
  it('EN ↔ TR anahtar kümesi aynı; her değer dolu; bilinmeyen tür "Game activity" / «Oyun hareketi»', () => {
    expect(anahtarlar(en).sort()).toEqual(anahtarlar(tr).sort());
    expect(Object.values(en).every(v => v.trim().length > 0)).toBe(true);
    expect(Object.values(tr).every(v => v.trim().length > 0)).toBe(true);
    expect(hareketEtiketi('BILINMEYEN_TUR')).toBe('Game activity');
    mockDil = 'tr';
    expect(hareketEtiketi('BILINMEYEN_TUR')).toBe('Oyun hareketi');
    expect(hareketEtiketi('LFA_HARVEST')).toBe('Laser Verimi');
  });
  it('web `account.json` ile aynı söz (Blok 360): LFA_HARVEST "Laser Yield", SK_STARTER_PACK "Starter pack"', () => {
    expect(hareketEtiketi('LFA_HARVEST')).toBe('Laser Yield');
    expect(hareketEtiketi('SK_STARTER_PACK')).toBe('Starter pack');
    expect(hareketEtiketi('SK_CUTOFF_REWARD')).toBe('Cutoff reward');
  });
  kosullu(serverVar, 'Server')(`Server ${KS.ref}: görünür her tür (${GORUNUR.length}) EN+TR etiketli; iz türleri (${DISI.length}) etiketsiz`, () => {
    expect(ENUM.length).toBeGreaterThan(60);
    expect(DISI.length).toBeGreaterThan(0);
    const eksik = GORUNUR.filter(t => !(TUR_ANAHTARI + t in en) || !(TUR_ANAHTARI + t in tr));
    expect(eksik).toEqual([]);
    const fazla = DISI.filter(t => TUR_ANAHTARI + t in en || TUR_ANAHTARI + t in tr);
    expect(fazla).toEqual([]);
    const yetim = anahtarlar(en).filter(t => t !== 'other' && !ENUM.includes(t));
    expect(yetim).toEqual([]);
  });
});

describe('S3 satır parçaları ve zaman', () => {
  it('işaret sayıyla; $ P1X defterinden (100 P1X = $1); gold; eşya; H2O centi → H2O', () => {
    const h = satir({ usdCents: -42, gold: 300, items: [{ itemCode: 'H2O', quantity: 250 }, { itemCode: 'REFINEMENT_COPY_SCROLL', quantity: 3 }, { itemCode: 'SK_COSMETIC', quantity: -1 }, { itemCode: 'ITM_009', quantity: 2 }] });
    expect(hareketParcalari(h, 'en')).toEqual(['-$0.42', '+300 gold', '+2.50 H2O', '+3x Copy Scroll', '-1x cosmetic', '+2x ITM_009']);
    mockDil = 'tr'; // söz uygulamanın dilinden (`cT`), sayı biçimi `dil`den
    expect(hareketParcalari(h, 'tr')).toEqual(['-$0,42', '+300 gold', '+2,50 H2O', '+3x Copy Scroll', '-1x kozmetik', '+2x ITM_009']);
    expect(hareketParcalari(satir({ usdCents: 1_000_000 }), 'tr')).toEqual(['+$10.000,00']);
    mockDil = 'en';
    expect(hareketParcalari(satir({ usdCents: 1_000_000 }), 'en')).toEqual(['+$10,000.00']);
  });
  it('sıfır parça yazılmaz; her şey sıfırsa parça yok (SK_* iz satırı)', () => {
    expect(hareketParcalari(satir({ usdCents: 0, gold: 0, items: [] }), 'en')).toEqual([]);
  });
  it('zaman UTC, dakika hassasiyetinde (web ile aynı)', () => {
    expect(hareketZamani('2026-10-16T05:12:33.000Z')).toBe('2026-10-16 05:12 UTC');
  });
});

describe('S4 hâl makinesi (saf)', () => {
  it('bekliyor → soruluyor; okunamadı/eski Server → offline; [] → bos; satır → var', () => {
    expect(hareketDurumu(undefined, true).durum).toBe('soruluyor');
    expect(hareketDurumu(undefined, false).durum).toBe('offline');
    expect(hareketDurumu({ balances: {} }, false).durum).toBe('offline');
    expect(hareketDurumu({ activity: 'bozuk' }, false).durum).toBe('offline');
    expect(hareketDurumu({ activity: [] }, false)).toEqual({ durum: 'bos', hareketler: [] });
    const d = hareketDurumu({ activity: [satir()] }, false);
    expect(d.durum).toBe('var');
    expect(d.hareketler).toHaveLength(1);
  });
  it('hata sebebi iOS `SKCuzdanHatasi.sinifla` ile: hesap · kapalı · yalnız gerçek ulaşılamazlık OFFLINE', () => {
    expect(hataSebebi({ status: 401, message: 'x' })).toBe('hesap');
    expect(hataSebebi({ status: 409, code: 'ACCOUNT_REQUIRED', message: 'x' })).toBe('hesap');
    expect(hataSebebi({ status: 403, code: 'ACCOUNT_LINK_REQUIRED', message: 'x' })).toBe('hesap');
    expect(hataSebebi({ status: 404, message: 'x' })).toBe('kapali');
    // iOS: kanıt isteyen 403 ve başka 409 hesap DEĞİL (sinifla → .kanitYok / .ulasilamadi → OFFLINE).
    expect(hataSebebi({ status: 403, code: 'PROVIDER_PROOF_REQUIRED', message: 'x' })).toBe('offline');
    expect(hataSebebi({ status: 409, code: 'EMAIL_TAKEN', message: 'x' })).toBe('offline');
    expect(hataSebebi({ status: 500, message: 'x' })).toBe('offline');
    expect(hataSebebi({ message: 'Network error' })).toBe('offline');
    expect(hataSebebi(null)).toBe('offline');
    // Gövde okunduysa hata sebebi değil gövde konuşur; okunamadıysa sebep.
    expect(hareketDurumu(undefined, false, { status: 401, message: 'x' }).durum).toBe('hesap');
    expect(hareketDurumu(undefined, false, { status: 404, message: 'x' }).durum).toBe('kapali');
    expect(hareketDurumu(undefined, false, { message: 'Network error' }).durum).toBe('offline');
    expect(hareketDurumu({ activity: [] }, false, { status: 500, message: 'x' }).durum).toBe('bos');
  });
});

describe('S4 yüzey: ACTIVITY kartı (M0 frag.wallet)', () => {
  it('satırlar: etiket · parçalar · zaman; ⓘ wallet.activity; durum satırı yok', async () => {
    sunucu({ data: { balances: { gold: 1 }, activity: [satir(), satir({ kind: 'LFA_HARVEST', usdCents: 42, items: [{ itemCode: 'H2O', quantity: -250 }] })] } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(var_(kok, 'sk-cuzdan-hareketler')).toBe(true);
    expect(var_(kok, 'sk-bilgi-wallet.activity')).toBe(true);
    expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual([]);
    expect(metinler(kok, 'sk-cuzdan-hareket-etiket')).toEqual(['Starter pack', 'Laser Yield']);
    expect(metinler(kok, 'sk-cuzdan-hareket-parca')).toEqual(['+$10,000.00', '+$0.42 · -2.50 H2O']);
    expect(metinler(kok, 'sk-cuzdan-hareket-zaman')).toEqual(['2026-10-16 05:12 UTC', '2026-10-16 05:12 UTC']);
    // Söz Server ⓘ başlığı ("Activity"); `etiket` rolü harf kapısında (`harf/Metin`, dil duyarlı) büyütür
    // → iOS `uyanis.cuzdan.hareketler` "ACTIVITY" ile bayt bayt aynı görünür.
    expect(metinler(kok, 'sk-cuzdan-hareket-baslik')).toEqual(['ACTIVITY']);
    // M0 `frag.wallet` ACTIVITY = etiket (10 px · BÜYÜK · geniş aralık · soluk) — iOS `.etiket` «HAREKETLER».
    expect(rolu(kok, 'sk-cuzdan-hareket-baslik')).toEqual(['etiket']);
    // Zaman iOS'ta `.etiket` (soluk, tek satır; ikincil ton yok).
    expect(rolu(kok, 'sk-cuzdan-hareket-zaman')).toEqual(['etiket', 'etiket']);
    sok();
  });
  it('TR: aynı yüzey, dilde', async () => {
    mockDil = 'tr';
    sunucu({ data: { activity: [satir({ kind: 'SK_CUTOFF_REWARD', usdCents: 0, gold: 300 })] } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-baslik')).toEqual(['HAREKETLER']); // iOS ONAY63 «HAREKETLER»
    expect(metinler(kok, 'sk-cuzdan-hareket-etiket')).toEqual(['Kesim ödülü']);
    expect(metinler(kok, 'sk-cuzdan-hareket-parca')).toEqual(['+300 gold']);
    sok();
  });
  it('okunamadı → OFFLINE · NOT CONNECTED (sk.m3.durum.offline); satır yok', async () => {
    sunucu({ error: { status: 500, message: 'x' } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual(['OFFLINE · NOT CONNECTED']);
    expect(var_(kok, 'sk-cuzdan-hareket-etiket')).toBe(false);
    sok();
  });
  it('TR hâl sözü katalogdan: ÇEVRİMDIŞI · BAĞLI DEĞİL / boş hâl iOS onaylı TR (literal EN değil)', async () => {
    mockDil = 'tr';
    sunucu({ error: { status: 500, message: 'x' } });
    const a = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(a.kok, 'sk-cuzdan-hareket-durum')).toEqual(['ÇEVRİMDIŞI · BAĞLI DEĞİL']);
    a.sok();
    sunucu({ data: { activity: [] } });
    const b = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(b.kok, 'sk-cuzdan-hareket-durum')).toEqual([]);
    expect(metinler(b.kok, 'sk-cuzdan-hareket-bos-baslik')).toEqual(['HENÜZ HAREKET YOK']); // `satir` rolü büyütür (iOS `.satir` gibi)
    expect(metinler(b.kok, 'sk-cuzdan-hareket-bos-sebep')).toEqual([
      'Başlangıç paketi, paketler, Quantum Reforge vuruşları ve ödüller oyun sunucusu kaydettikçe burada görünür.',
    ]);
    expect(metinler(b.kok, 'sk-cuzdan-hareket-bos-kapi-metni')).toEqual(['Burada ne görünür ›']);
    b.sok();
  });
  it('hesap isteyen cevap (401 · 409 ACCOUNT_REQUIRED · 403 ACCOUNT_LINK_REQUIRED) → hesap cümlesi, OFFLINE değil', async () => {
    for (const error of [{ status: 401, message: 'x' }, { status: 409, code: 'ACCOUNT_REQUIRED', message: 'x' }, { status: 403, code: 'ACCOUNT_LINK_REQUIRED', message: 'x' }]) {
      sunucu({ error });
      const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
      expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual(['Connect your account with Apple or Google first.']);
      sok();
    }
    mockDil = 'tr';
    sunucu({ error: { status: 401, message: 'x' } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual(['Önce hesabını Apple ya da Google ile bağla.']);
    sok();
  });
  it('404 (modül bayrağı kapalı) → ürünün bayrak-kapalı sözü `sk.m3.durum.kapali`, OFFLINE değil, bağlama sözü değil (orkestra D-2, KARAR 57)', async () => {
    sunucu({ error: { status: 404, message: 'x' } });
    const a = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(a.kok, 'sk-cuzdan-hareket-durum')).toEqual(['NOT OPEN ON THIS SERVER']);
    a.sok();
    mockDil = 'tr';
    const b = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(b.kok, 'sk-cuzdan-hareket-durum')).toEqual(['BU SUNUCUDA AÇIK DEĞİL']);
    b.sok();
    // Classic kabukta da aynı söz (bağlama öğesi olmayan yer).
    useFlagsStore.setState({ kabuk: 'classic' } as never);
    const c = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(c.kok, 'sk-cuzdan-hareket-durum')).toEqual(['BU SUNUCUDA AÇIK DEĞİL']);
    c.sok();
  });
  it('gerçek ulaşılamazlık (ağ hatası, status yok) → OFFLINE · NOT CONNECTED', async () => {
    sunucu({ error: { message: 'Network error' } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual(['OFFLINE · NOT CONNECTED']);
    sok();
  });
  it('eski Server (activity alanı yok) → OFFLINE, boş liste uydurulmaz', async () => {
    sunucu({ data: { balances: { gold: 1 } } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual(['OFFLINE · NOT CONNECTED']);
    sok();
  });
  it('boş defter → dört parça (iOS `emptyState`): glif · başlık · sebep · kapı → ⓘ wallet.activity', async () => {
    sunucu({ data: { activity: [] } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual([]);
    expect(var_(kok, 'sk-cuzdan-hareket-bos-glif')).toBe(true);
    expect(metinler(kok, 'sk-cuzdan-hareket-bos-baslik')).toEqual(['NO ACTIVITY YET']);
    expect(metinler(kok, 'sk-cuzdan-hareket-bos-sebep')).toEqual([
      'The starter pack, packs, Quantum Reforge strikes and rewards show up here as the game server records them.',
    ]);
    expect(metinler(kok, 'sk-cuzdan-hareket-bos-kapi-metni')).toEqual(['What shows up here ›']);
    // iOS rolleri: başlık `.satir` · sebep `.satirMetni` · kapı `.satirMetni` (vurgu, 44 pt hedef).
    expect(rolu(kok, 'sk-cuzdan-hareket-bos-baslik')).toEqual(['satir']);
    expect(rolu(kok, 'sk-cuzdan-hareket-bos-sebep')).toEqual(['satirMetni']);
    expect(rolu(kok, 'sk-cuzdan-hareket-bos-kapi-metni')).toEqual(['satirMetni']);
    const kapi = kok.root.findAll(n => n.props.testID === 'sk-cuzdan-hareket-bos-kapi' && typeof n.props.onPress === 'function')[0];
    expect(bilgiSayfasiAc).not.toHaveBeenCalled();
    act(() => kapi.props.onPress());
    expect(bilgiSayfasiAc).toHaveBeenCalledWith({ kimlik: 'wallet.activity', canli: [] });
    sok();
  });
  it('yanıt gelmeden → CONNECTING… (sk.m3.durum.soruluyor); sıfır ya da OFFLINE uydurulmaz', async () => {
    sunucu(() => new Promise(() => undefined));
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />, false);
    expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual(['CONNECTING…']);
    sok();
  });
  it('oturum yok → OFFLINE, istek atılmaz (iOS `SKCuzdanServisi.yukle`: adres/oturum yok → acik=false, hesap=false → OFFLINE)', async () => {
    mockUid = undefined;
    sunucu({ data: { activity: [] } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-durum')).toEqual(['OFFLINE · NOT CONNECTED']);
    expect(get).not.toHaveBeenCalled();
    sok();
  });
  it('Classic kabukta liste çizilir, ⓘ çizilmez (LfaCard emsali)', async () => {
    useFlagsStore.setState({ kabuk: 'classic' } as never);
    sunucu({ data: { activity: [satir()] } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-etiket')).toEqual(['Starter pack']);
    expect(var_(kok, 'sk-bilgi-wallet.activity')).toBe(false);
    sok();
  });
  it('Classic kabukta boş hâl: glif · başlık · sebep; ⓘ kapısı çizilmez (ⓘ katmanı yalnız SK kabuğunda)', async () => {
    useFlagsStore.setState({ kabuk: 'classic' } as never);
    sunucu({ data: { activity: [] } });
    const { kok, sok } = await ciz(<SkCuzdanHareketleri />);
    expect(metinler(kok, 'sk-cuzdan-hareket-bos-baslik')).toEqual(['NO ACTIVITY YET']);
    expect(var_(kok, 'sk-cuzdan-hareket-bos-kapi')).toBe(false);
    sok();
  });
});

describe('S5 BİR istek', () => {
  it('üst çubuk + kart birlikte: /sk/wallet bir kez okunur', async () => {
    sunucu({ data: { balances: { h2oCenti: 450 }, activity: [satir()] } });
    const Okuyucu = () => {
      useUstBarOzeti();
      return null;
    };
    const { kok, sok } = await ciz(
      <>
        <Okuyucu />
        <SkCuzdanHareketleri />
      </>,
    );
    expect(metinler(kok, 'sk-cuzdan-hareket-etiket')).toEqual(['Starter pack']);
    expect(get.mock.calls.filter(c => c[0] === '/sk/wallet')).toHaveLength(1);
    sok();
  });
});
