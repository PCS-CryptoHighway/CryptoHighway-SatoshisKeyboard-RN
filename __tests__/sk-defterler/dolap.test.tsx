/**
 * A-17 · THE PROOF LOCKER (`kazanimDolabi`).
 * Ölçülen: iOS `KazanimDolabiCekirdegi` (merdiven parametre · sezon adı ·
 * sahipsiz premium yok · mühür ZEROLAW · sayaç yalnız kanıt), üç tel
 * sözleşmesi, iOS bayatlık pencereleri (30/45/60 sn), ekranın hâlleri
 * (veri · boş · kaynak başına hata), varışlar (`SKYol` adıyla), erişim
 * etiketi ve hiçbir hâlde ham anahtar basılmaması.
 */
import React from 'react';
import fs from 'fs';
import path from 'path';
import { StyleSheet, Text } from 'react-native';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({
  language: 'en',
  t: (k: string, o?: { defaultValue?: string }) => o?.defaultValue ?? k,
}));
const mockGit = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({ goBack: jest.fn(), navigate: mockGit }),
}));
const mockModul = jest.fn();
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: Object.assign((sel: (s: unknown) => unknown) => sel({ setActiveModule: mockModul }), {
    getState: () => ({ setActiveModule: mockModul }),
  }),
}));
const mockGet = jest.fn();
// RN-2: `kayit.ts` 12 grubu yükler → mağaza › `caravan.service` açılışta `new ApiClient`; sahte yalnız sınıfı yüklenebilir kılar (davranış yok).
jest.mock('../../src/services/apiClient', () => ({ ApiClient: jest.fn(), apiClient: { get: (...a: unknown[]) => mockGet(...a) } }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { dt, dtf, dtVarMi } from '../../src/sk/ekranlar/defterler/ortak/metin';
import {
  DOLAP_RAYLARI,
  RAY_KANAL_KAYNAGI,
  RAY_VARIS_YOLU,
  anahtarArgumanlari,
  bos,
  dolap,
  halAnahtari,
  halTokeni,
  kanitSayaci,
  kavsakKarolari,
  kuralAnahtari,
  muhurKarosu,
  nobetKarolari,
  sezonAdi,
  varisAnahtari,
  type DolapKarosu,
  type DolapSezonSatiri,
} from '../../src/sk/ekranlar/defterler/dolap/dolap.cekirdek';
import {
  ORDER_PENCERESI_MS,
  SEZON_PENCERESI_MS,
  SINYAL_PENCERESI_MS,
  STREAK_BASAMAKLARI,
  dolapGorunumu,
  dolapOkuIfStale,
  muhurSayaci,
  orderTelMi,
  sezonTelMi,
  sinyalTelMi,
  useDolapOrderDeposu,
  useDolapSezonDeposu,
  useDolapSinyalDeposu,
  type OrderDurumuTel,
  type SezonEviTel,
} from '../../src/sk/ekranlar/defterler/dolap/dolap.servis';
import { DolapEkrani, anahtarCumlesi, karoErisimEtiketi } from '../../src/sk/ekranlar/defterler/dolap/DolapEkrani';
import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import { useTema } from '../../src/sk/tema';
import { DEFTER_YAZI } from '../../src/sk/ekranlar/defterler/ortak/stil';
import defterEn from '../../src/sk/ekranlar/defterler/dil/en.json';
import defterTr from '../../src/sk/ekranlar/defterler/dil/tr.json';
import kabukEn from '../../src/sk/kabuk/dil/en.json';
import kabukTr from '../../src/sk/kabuk/dil/tr.json';

// ── Çekirdek (iOS KazanimDolabiCekirdegi) ────────────────────────────────

const LOCKER_EN = { title: (defterEn as Record<string, string>)['locker.title'] };
const LOCKER_TR = { title: (defterTr as Record<string, string>)['locker.title'] };
const KABUK_EN = kabukEn as Record<string, string>;
const KABUK_TR = kabukTr as Record<string, string>;

describe('nöbet rayı — merdiven PARAMETRE', () => {
  it('seri 0: yedi karo da çizilir, hepsi KİLİTLİ, hepsi anahtarını yazar', () => {
    const k = nobetKarolari(0, STREAK_BASAMAKLARI);
    expect(k.map(x => x.id)).toEqual(['nobet.1', 'nobet.7', 'nobet.30', 'nobet.90', 'nobet.365', 'nobet.730', 'nobet.1280']);
    expect(k.every(x => x.hal === 'kilitli')).toBe(true);
    expect(k.every(x => x.anahtarAnahtari === 'locker.key.watch')).toBe(true);
    expect(k.map(x => x.anahtarSayilari)).toEqual([[1], [7], [30], [90], [365], [730], [1280]]);
  });
  it('seri 30: 1 · 7 · 30 kazanıldı, 90 ve üstü kilitli (eşit = kazanıldı)', () => {
    const k = nobetKarolari(30, STREAK_BASAMAKLARI);
    expect(k.filter(x => x.hal === 'kazanilmis').map(x => x.id)).toEqual(['nobet.1', 'nobet.7', 'nobet.30']);
  });
  it('basamaklar DIŞARIDAN: başka merdiven geçilirse o çizilir (taban 1 + sıralı)', () => {
    expect(nobetKarolari(4, [5, 3]).map(x => [x.id, x.hal])).toEqual([
      ['nobet.1', 'kazanilmis'],
      ['nobet.3', 'kazanilmis'],
      ['nobet.5', 'kilitli'],
    ]);
  });
  it('🔴 YASA D3: çekirdek merdiven TAŞIMAZ — basamak verilmezse yalnız taban (1)', () => {
    expect(nobetKarolari(5000, []).map(x => x.id)).toEqual(['nobet.1']);
    expect(
      dolap({ seri: 5000, basamaklar: [], sezonSatirlari: [], xpPerTier: 0, sezonKodu: '', muhurSayaci: null })
        .filter(k => k.ray === 'nobet').length,
    ).toBe(1);
  });
  it('kanonik merdiven iOS StreakTier.milestones ile aynı', () => {
    expect(STREAK_BASAMAKLARI).toEqual([7, 30, 90, 365, 730, 1280]);
  });
});

describe('sezon adı — ham kod ekrana basılmaz, tanınmayan biçim BOZULMAZ', () => {
  it.each([
    ['season_2', 'SEASON 2'],
    ['  Season_12 ', 'SEASON 12'],
    ['SEASON_3', 'SEASON 3'],
    ['season_02', 'SEASON 02'],
    ['season_', 'season_'],
    ['season_2a', 'season_2a'],
    ['winter', 'winter'],
    ['', ''],
    // Foundation `.whitespaces` satır sonunu KIRPMAZ → kuyruk rakam değil → olduğu gibi.
    ['season_2\n', 'season_2\n'],
  ])('%j → %j', (kod, ad) => expect(sezonAdi(kod)).toBe(ad));
});

const satir = (kademe: number, serit: string, alindi: boolean, alinabilir: boolean): DolapSezonSatiri => ({
  kademe,
  serit,
  alindi,
  alinabilir,
});

describe('kavşak rayı — sahipsiz PREMIUM çizilmez, HXP = kademe × xpPerTier', () => {
  const k = kavsakKarolari(
    [
      satir(1, 'FREE', true, false),
      satir(2, 'FREE', false, true),
      satir(3, 'FREE', false, false),
      satir(1, 'PREMIUM', false, true),
      satir(2, 'PREMIUM', true, false),
    ],
    400,
    'SEASON 2',
  );
  it('PREMIUM && !alindi satırı karo DOĞURMAZ (alınabilir olsa bile)', () => {
    expect(k.map(x => x.id)).toEqual(['kavsak.1.FREE', 'kavsak.2.FREE', 'kavsak.3.FREE', 'kavsak.2.PREMIUM']);
  });
  it('hâller: alındı/alınabilir → kazanıldı · ikisi de değil → kilitli · PREMIUM alındı → SATIN ALINDI', () => {
    expect(k.map(x => x.hal)).toEqual(['kazanilmis', 'kazanilmis', 'kilitli', 'satinAlinmis']);
  });
  it('bekliyor yalnız FREE alınabilir ve alınmamışta', () => {
    expect(k.map(x => x.bekliyor)).toEqual([false, true, false, false]);
  });
  it('reçete: sezon adı + kademe + türetilmiş HXP', () => {
    expect(k[1].anahtarAnahtari).toBe('locker.key.interchange');
    expect(k[1].anahtarMetni).toBe('SEASON 2');
    expect(k[1].anahtarSayilari).toEqual([2, 800]);
    expect(anahtarArgumanlari(k[1])).toEqual(['SEASON 2', 2, 800]);
  });
});

describe('mühür rayı — TEK karo, ZEROLAW', () => {
  it.each([
    [null, 'locker.key.seal.noOrder', [], 'kilitli'],
    [0, 'locker.key.seal', [], 'kilitli'],
    [-1, 'locker.key.seal', [], 'kilitli'],
    [3, 'locker.key.seal.held', [3], 'kazanilmis'],
  ] as const)('sayaç %p → %s', (sayac, anahtar, sayilar, hal) => {
    const m = muhurKarosu(sayac);
    expect(m.id).toBe('muhur.crest');
    expect(m.anahtarAnahtari).toBe(anahtar);
    expect(m.anahtarSayilari).toEqual(sayilar);
    expect(m.hal).toBe(hal);
  });
});

describe('dolap · sayaç · hâl/varış anahtarları', () => {
  const tum = dolap({
    seri: 7,
    basamaklar: STREAK_BASAMAKLARI,
    sezonSatirlari: [satir(1, 'FREE', true, false), satir(1, 'PREMIUM', true, false)],
    xpPerTier: 400,
    sezonKodu: 'SEASON 2',
    muhurSayaci: null,
  });
  it('sıra: nöbet · kavşak · mühür', () => {
    expect(tum.map(k => k.ray)).toEqual(['nobet', 'nobet', 'nobet', 'nobet', 'nobet', 'nobet', 'nobet', 'kavsak', 'kavsak', 'muhur']);
    expect(DOLAP_RAYLARI).toEqual(['nobet', 'kavsak', 'muhur']);
  });
  it('sayaç YALNIZ kanıtı sayar — satın alınan paydaya girmez', () => {
    expect(kanitSayaci(tum)).toEqual({ kazanilmis: 3, toplam: 9 });
    expect(bos(tum)).toBe(false);
    expect(bos(nobetKarolari(0, STREAK_BASAMAKLARI))).toBe(true);
    // Yalnız satın alınmış karo varken de dolap BOŞTUR (kanıt yok).
    expect(bos(kavsakKarolari([satir(1, 'PREMIUM', true, false)], 1, 'x'))).toBe(true);
  });
  it('hâl anahtarı cümle değil anahtar; bekleyen kazanılmış ayrı', () => {
    const k = (o: Partial<DolapKarosu>): DolapKarosu => ({ ...tum[0], ...o });
    expect(halAnahtari(k({ hal: 'kazanilmis' }))).toBe('locker.state.earned');
    expect(halAnahtari(k({ hal: 'kazanilmis', bekliyor: true }))).toBe('locker.state.waiting');
    expect(halAnahtari(k({ hal: 'satinAlinmis' }))).toBe('locker.state.owned');
    expect(halAnahtari(k({ hal: 'kilitli' }))).toBe('locker.state.locked');
    expect(varisAnahtari(k({ ray: 'nobet' }))).toBe('locker.goto.watch');
    expect(varisAnahtari(k({ ray: 'kavsak' }))).toBe('locker.goto.interchange');
    expect(varisAnahtari(k({ ray: 'muhur' }))).toBe('locker.goto.seal');
  });
  it('🔴 kazanılan ile satın alınan AYNI token\'ı paylaşmaz', () => {
    expect(halTokeni('kazanilmis')).toBe('brandGold');
    expect(halTokeni('satinAlinmis')).toBe('kervanAltini');
    expect(halTokeni('kilitli')).toBe('brandMuted');
  });
  it('her rayın canlı kanalı var; varış iOS router eşlemesiyle SKYol adı', () => {
    for (const r of DOLAP_RAYLARI) expect(RAY_KANAL_KAYNAGI[r].length).toBeGreaterThan(0);
    expect(RAY_VARIS_YOLU).toEqual({ nobet: 'signal', kavsak: 'highwayPass', muhur: 'orders' });
    for (const y of Object.values(RAY_VARIS_YOLU)) expect(SK_YOLLAR).toContain(y);
    expect(SK_YOLLAR).toContain('kazanimDolabi');
  });
  it('X89: ekranın adı GÖVDEDE ve başlık rolünde; çubuk çekmece adında kalır', async () => {
    yanit({ sinyal: { data: SINYAL }, sezon: { data: SEZON }, order: { data: ORDER } });
    const r = await kur();
    const baslik = bul(r, 'dolap-ekran-basligi')[0];
    expect(baslik.props.children).toBe(LOCKER_EN.title);
    expect(baslik.props.accessibilityRole).toBe('header');
    expect(StyleSheet.flatten(baslik.props.style)).toMatchObject({ ...DEFTER_YAZI.ekranBasligi, color: renk.metin });
    // Başlık bloğunun ilk çocuğu: sayacın ve alt başlığın üstünde.
    const blok = bul(r, 'dolap-baslik')[0];
    const sira = blok.findAllByType(Text).map(n => n.props.children);
    expect(sira[0]).toBe(LOCKER_EN.title);
    // Çubuk değişmedi: çekmece satırının kendi adı.
    expect(metinler(r)).toContain(KABUK_EN['sk.cekmece.locker']);
  });

  it('X89: bayt iki dilde iOS onaylı (Onay 263), çekmece adı dokunulmadı', () => {
    expect(LOCKER_EN.title).toBe('THE PROOF LOCKER');
    expect(LOCKER_TR.title).toBe('KAZANIM DOLABI');
    expect(KABUK_EN['sk.cekmece.locker']).toBe('LOCKER');
    expect(KABUK_TR['sk.cekmece.locker']).toBe('LOCKER');
  });

  it('X89 rol: defter kabuğunu kullanan HER ekran kendi `*.title`ını gövdede başlık rolüyle çizer', () => {
    const kok = path.join(__dirname, '../../src/sk/ekranlar/defterler');
    const ekranlar = ['dolap/DolapEkrani', 'gunDefteri/GunDefteriEkrani', 'kayitSalonu/KayitSalonuEkrani', 'kanit/KanitEkrani', 'proving/ProvingEkrani', 'sicil/SicilEkrani'];
    const kaynak = (f: string) => fs.readFileSync(path.join(kok, `${f}.tsx`), 'utf8');
    // Liste eksik kalamasın: yeni defter ekranı bu teste girmek zorunda.
    const hepsi = fs
      .readdirSync(kok, { recursive: true, encoding: 'utf8' })
      .filter(f => f.endsWith('.tsx') && !f.includes('DefterKabugu') && fs.readFileSync(path.join(kok, f), 'utf8').includes('<DefterEkrani'))
      .map(f => f.replace(/\.tsx$/, ''))
      .sort();
    expect(hepsi).toEqual([...ekranlar].sort());
    const eksik = ekranlar.filter(f => {
      const s = kaynak(f);
      const dogrudan = /<SkMetin\b[^>]*\bbaslikRolu\b[^>]*>\s*\{dt\('[\w.]+\.title'\)\}/.test(s);
      const ortak = /<DefterBasligi\s+baslik=\{dt\('[\w.]+\.title'\)\}/.test(s);
      return !(dogrudan || ortak);
    });
    expect(eksik).toEqual([]);
    expect(fs.readFileSync(path.join(kok, 'ortak/DefterKabugu.tsx'), 'utf8')).toMatch(/ekranBasligi\} renk=\{r\.metin\} baslikRolu>\{baslik\}/);
  });

  it('ekranın kullandığı HER anahtar metin tablosunda var', () => {
    const anahtarlar = [
      'locker.title', 'locker.counter', 'locker.subtitle', 'locker.empty.title', 'locker.empty.body', 'locker.lore',
      'locker.a11y.tile', 'locker.a11y.hint', 'locker.key.watch', 'locker.key.interchange',
      'locker.key.seal', 'locker.key.seal.held', 'locker.key.seal.noOrder',
      'locker.state.earned', 'locker.state.waiting', 'locker.state.owned', 'locker.state.locked',
      'locker.goto.watch', 'locker.goto.interchange', 'locker.goto.seal',
      ...DOLAP_RAYLARI.map(kuralAnahtari),
    ];
    expect(anahtarlar.filter(a => !dtVarMi(a))).toEqual([]);
  });
});

// ── Tel sözleşmeleri + tel → çekirdek ────────────────────────────────────

const SINYAL = { currentStreak: 3, longestStreak: 30, totalExecutions: 9, signalLevel: 1, signalXp: 0, paidTier: 0, lastActiveDate: null };
const SEZON: SezonEviTel & Record<string, unknown> = {
  available: true,
  rewardEligible: true,
  season: { code: 'season_2', xpPerTier: 400, title: 'S2', endsAt: '2026-11-01T00:00:00.000Z', maxTier: 30, hasPremium: true, premiumPurchasable: false, archived: false } as SezonEviTel['season'],
  tiers: [
    { tier: 1, track: 'FREE', claimed: true, claimable: false },
    { tier: 1, track: 'PREMIUM', claimed: false, claimable: true },
    { tier: 2, track: 'FREE', claimed: false, claimable: true },
    { tier: 2, track: 'PREMIUM', claimed: true, claimable: false },
    { tier: 3, track: 'FREE', claimed: false, claimable: false },
  ],
};
const ORDER: OrderDurumuTel = { available: true, me: { order: 'TEMPEST', points: 12, rank: 2 }, crests: 2 };

describe('tel sözleşmeleri', () => {
  it('/intel/progress: Int alanlar şart', () => {
    expect(sinyalTelMi(SINYAL)).toBe(true);
    expect(sinyalTelMi({ ...SINYAL, longestStreak: undefined })).toBe(false);
    expect(sinyalTelMi({ ...SINYAL, longestStreak: '30' })).toBe(false);
    expect(sinyalTelMi({ ...SINYAL, longestStreak: 2.5 })).toBe(false);
    expect(sinyalTelMi(null)).toBe(false);
  });
  it('/season/home: kapalı sezon (available:false, season/tiers yok) geçerlidir', () => {
    expect(sezonTelMi({ available: false, rewardEligible: true })).toBe(true);
    expect(sezonTelMi(SEZON)).toBe(true);
    expect(sezonTelMi({ ...SEZON, season: { code: 2, xpPerTier: 400 } })).toBe(false);
    expect(sezonTelMi({ ...SEZON, tiers: [{ tier: 1, track: 'FREE', claimed: 'yes', claimable: false }] })).toBe(false);
    expect(sezonTelMi({ ...SEZON, tiers: {} })).toBe(false);
    expect(sezonTelMi([])).toBe(false);
  });
  it('/orders/standings: kapalı (available:false) ve Order\'sız (me:null) geçerlidir', () => {
    expect(orderTelMi({ available: false })).toBe(true);
    expect(orderTelMi({ available: true, me: null, orders: [] })).toBe(true);
    expect(orderTelMi(ORDER)).toBe(true);
    expect(orderTelMi({ ...ORDER, crests: '2' })).toBe(false);
    expect(orderTelMi({ available: 'yes' })).toBe(false);
  });
  it('mühür sayacı: me yok → null; me var, crests yok → 0 (iOS `?? 0`)', () => {
    expect(muhurSayaci({ available: false })).toBeNull();
    expect(muhurSayaci({ available: true, me: null, crests: 5 })).toBeNull();
    expect(muhurSayaci({ available: true, me: ORDER.me })).toBe(0);
    expect(muhurSayaci(ORDER)).toBe(2);
  });
});

describe('dolapGorunumu — okunmayan kaynak "boş" değildir', () => {
  it('hiçbiri okunmadı: karo yok, sayaç yok, boş durum yok', () => {
    expect(dolapGorunumu({})).toEqual({ karolar: [], sayac: null, bos: false });
  });
  it('üçü okundu: iOS sayısı (nöbet 7 · FREE 3 · mühür 1; PREMIUM paydada yok)', () => {
    const g = dolapGorunumu({ sinyal: SINYAL, sezon: SEZON, order: ORDER });
    expect(g.sayac).toEqual({ kazanilmis: 3 + 2 + 1, toplam: 7 + 3 + 1 });
    expect(g.bos).toBe(false);
    expect(g.karolar.find(k => k.id === 'kavsak.2.FREE')?.anahtarMetni).toBe('SEASON 2');
  });
  it('biri eksik: okunanların karoları var, sayaç ve boş durum BASILMAZ', () => {
    const g = dolapGorunumu({ sezon: SEZON, order: { available: true, me: null } });
    expect(g.karolar.some(k => k.ray === 'nobet')).toBe(false);
    expect(g.karolar.some(k => k.ray === 'kavsak')).toBe(true);
    expect(g.sayac).toBeNull();
    expect(g.bos).toBe(false);
  });
  it('üçü okundu ve kanıt yok: boş (sezon kapalı → kavşak rayı yok)', () => {
    const g = dolapGorunumu({ sinyal: { currentStreak: 0, longestStreak: 0 }, sezon: { available: false }, order: { available: false } });
    expect(g.sayac).toEqual({ kazanilmis: 0, toplam: 8 });
    expect(g.bos).toBe(true);
    expect(g.karolar.some(k => k.ray === 'kavsak')).toBe(false);
  });
});

describe('bayatlık pencereleri (iOS sezon 30 sn · Order 45 sn · sinyal 60 sn)', () => {
  it('her kaynak kendi penceresiyle yeniden okunur', async () => {
    expect([SEZON_PENCERESI_MS, ORDER_PENCERESI_MS, SINYAL_PENCERESI_MS]).toEqual([30_000, 45_000, 60_000]);
    let simdi = 5_000_000;
    const saat = jest.spyOn(Date, 'now').mockImplementation(() => simdi);
    try {
      for (const d of [useDolapSinyalDeposu, useDolapSezonDeposu, useDolapOrderDeposu]) d.getState().sifirla();
      mockGet.mockReset();
      mockGet.mockResolvedValue({ data: undefined, error: { message: 'x' } });
      const yollar = () => mockGet.mock.calls.map(c => c[0]);
      await act(async () => dolapOkuIfStale());
      expect(yollar().sort()).toEqual(['/intel/progress', '/orders/standings', '/season/home']);
      mockGet.mockClear();
      simdi += 29_000;
      await act(async () => dolapOkuIfStale());
      expect(yollar()).toEqual([]);
      simdi += 2_000; // 31 sn
      await act(async () => dolapOkuIfStale());
      expect(yollar()).toEqual(['/season/home']);
      mockGet.mockClear();
      simdi += 15_000; // 46 sn (sezon 15 sn önce okundu)
      await act(async () => dolapOkuIfStale());
      expect(yollar()).toEqual(['/orders/standings']);
      mockGet.mockClear();
      simdi += 15_000; // 61 sn
      await act(async () => dolapOkuIfStale());
      expect(yollar().sort()).toEqual(['/intel/progress', '/season/home']);
    } finally {
      saat.mockRestore();
    }
  });
});

// ── Ekran ────────────────────────────────────────────────────────────────

const metinler = (r: ReactTestRenderer.ReactTestRenderer) =>
  r.root.findAllByType(Text).map(t => [t.props.children].flat().join(''));
const bul = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => typeof n.type === 'string' && n.props?.testID === id);
const idVar = (r: ReactTestRenderer.ReactTestRenderer, id: string) => bul(r, id).length > 0;
const stilRengi = (n: ReactTestRenderer.ReactTestInstance) =>
  [n.props.style].flat(5).filter(Boolean).reduce((a: string | undefined, s: { color?: string }) => s.color ?? a, undefined);
/** Karo düğümünden hâl yazısının host Text'i. */
const karoHali = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  bul(r, `dolap-karo-${id}`)[0].findAll(n => typeof n.type === 'string' && n.props?.testID === 'dolap-karo-hal')[0];

type Yanit = { data?: unknown; error?: unknown } | Error;
const yanit = (y: { sinyal: Yanit; sezon: Yanit; order: Yanit }) => {
  mockGet.mockImplementation((yol: string) => {
    const v = yol === '/intel/progress' ? y.sinyal : yol === '/season/home' ? y.sezon : y.order;
    return v instanceof Error ? Promise.reject(v) : Promise.resolve(v);
  });
};

let renk: ReturnType<typeof useTema>['renk'];
const TemaOku = () => {
  renk = useTema().renk;
  return null;
};

let son: ReactTestRenderer.ReactTestRenderer | undefined;
const kapat = () => {
  if (son) act(() => son!.unmount());
  son = undefined;
};
afterEach(kapat);

const kur = async () => {
  kapat();
  for (const d of [useDolapSinyalDeposu, useDolapSezonDeposu, useDolapOrderDeposu]) d.getState().sifirla();
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => {
    r = ReactTestRenderer.create(
      <>
        <TemaOku />
        <DolapEkrani />
      </>,
    );
  });
  son = r;
  return r;
};

const HAM_ANAHTAR = /^locker\.[a-z]/;

describe('DolapEkrani', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockGit.mockReset();
    mockModul.mockReset();
  });

  it('üç ucu literal yolla okur (kimlik gövdeden geçmez)', async () => {
    yanit({ sinyal: { data: SINYAL }, sezon: { data: SEZON }, order: { data: ORDER } });
    await kur();
    expect(mockGet).toHaveBeenCalledWith('/intel/progress');
    expect(mockGet).toHaveBeenCalledWith('/season/home');
    expect(mockGet).toHaveBeenCalledWith('/orders/standings');
  });

  it('veri: sayaç yalnız kanıt, üç ray, reçeteler, altın YALNIZ kazanılmışta', async () => {
    yanit({ sinyal: { data: SINYAL }, sezon: { data: SEZON }, order: { data: ORDER } });
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(dtf('locker.counter', 6, 11));
    expect(m).toContain(dt('locker.subtitle'));
    expect(idVar(r, 'dolap-bos')).toBe(false);
    for (const ray of DOLAP_RAYLARI) {
      expect(idVar(r, `dolap-ray-${ray}`)).toBe(true);
      expect(m).toContain(dt(kuralAnahtari(ray)));
    }
    expect(m).toContain('Day 30+ unbroken');
    expect(m).toContain('SEASON 2 · Interchange 2 · 800 HXP');
    expect(m).toContain('2 sealed');
    expect(m).toContain(dt('locker.lore'));
    // Sahipsiz premium yok; sahip olunan premium var.
    expect(idVar(r, 'dolap-karo-kavsak.1.PREMIUM')).toBe(false);
    expect(idVar(r, 'dolap-karo-kavsak.2.PREMIUM')).toBe(true);
    expect(bul(r, 'dolap-karo-hal').length).toBe(7 + 4 + 1);
    // Renk dili.
    expect(stilRengi(karoHali(r, 'nobet.30'))).toBe(renk.brandGold);
    expect(stilRengi(karoHali(r, 'nobet.90'))).toBe(renk.soluk);
    expect(stilRengi(karoHali(r, 'kavsak.2.PREMIUM'))).not.toBe(renk.brandGold);
    expect(stilRengi(karoHali(r, 'muhur.crest'))).toBe(renk.brandGold);
    expect(stilRengi(bul(r, 'dolap-sayac')[0])).toBe(renk.altinMetin);
    // Hâl yazıları.
    expect(karoHali(r, 'kavsak.2.FREE').props.children).toBe(dt('locker.state.waiting'));
    expect(karoHali(r, 'kavsak.2.PREMIUM').props.children).toBe(dt('locker.state.owned'));
    expect(karoHali(r, 'nobet.90').props.children).toBe(dt('locker.state.locked'));
    expect(m).toContain(dt('locker.goto.watch'));
  });

  it('kilitli karo DÜĞMEDİR: erişim etiketi hâl + varış + anahtar, ipucu kazandıran ekran', async () => {
    yanit({ sinyal: { data: SINYAL }, sezon: { data: SEZON }, order: { data: ORDER } });
    const r = await kur();
    const [karo] = bul(r, 'dolap-karo-nobet.90');
    expect(karo.props.accessibilityRole).toBe('button');
    expect(karo.props.accessibilityLabel).toBe(
      dtf('locker.a11y.tile', dt('locker.state.locked'), dt('locker.goto.watch'), 'Day 90+ unbroken'),
    );
    expect(karo.props.accessibilityHint).toBe(dt('locker.a11y.hint'));
    expect(karo.props.accessibilityState?.disabled).not.toBe(true);
  });

  it('varış iOS router\'ı gibi: nöbet → signal, kavşak → highwayPass (A-19 SkSezonHighwayPass), mühür → orders (A-20 SkOrderHub) — RN-2', async () => {
    yanit({ sinyal: { data: SINYAL }, sezon: { data: SEZON }, order: { data: ORDER } });
    const r = await kur();
    const bas = async (id: string) => {
      const [n] = bul(r, `dolap-karo-${id}`);
      await act(async () => (n.props.onClick ? n.props.onClick() : n.props.onPress?.()));
    };
    await bas('nobet.1280'); // kilitli karo da götürür
    expect(mockModul).toHaveBeenCalledWith('signal');
    expect(mockGit).toHaveBeenLastCalledWith('ModuleMain', undefined);
    await bas('kavsak.3.FREE');
    expect(mockGit).toHaveBeenLastCalledWith('SkSezonHighwayPass', undefined);
    await bas('muhur.crest');
    expect(mockGit).toHaveBeenLastCalledWith('SkOrderHub', undefined);
    expect(mockGit).toHaveBeenCalledTimes(3);
  });

  it('boş dolap: cümle (rakam değil), karolar yine TAM çizilir; sezon kapalıysa kavşak rayı yok', async () => {
    yanit({
      sinyal: { data: { ...SINYAL, currentStreak: 0, longestStreak: 0 } },
      sezon: { data: { available: false, rewardEligible: false } },
      order: { data: { available: true, me: null, orders: [] } },
    });
    const r = await kur();
    const m = metinler(r);
    expect(idVar(r, 'dolap-bos')).toBe(true);
    expect(m).toContain(dt('locker.empty.title'));
    expect(m).toContain(dt('locker.empty.body'));
    expect(m).toContain(dtf('locker.counter', 0, 8));
    expect(idVar(r, 'dolap-ray-kavsak')).toBe(false);
    expect(bul(r, 'dolap-karo-hal').length).toBe(8);
    expect(m).toContain(dt('locker.key.seal.noOrder'));
    expect(m).not.toContain(dtf('locker.key.seal.held', 0));
    for (const ray of DOLAP_RAYLARI) expect(idVar(r, `dolap-hata-${ray}`)).toBe(false);
  });

  it('Order\'a katkı var ama hafta yok: "0 sealed" DEĞİL, kelime', async () => {
    yanit({ sinyal: { data: SINYAL }, sezon: { data: SEZON }, order: { data: { ...ORDER, crests: 0 } } });
    const r = await kur();
    const m = metinler(r);
    expect(m).toContain(dt('locker.key.seal'));
    expect(m.some(x => /\b0 sealed/.test(x))).toBe(false);
  });

  it('nöbet okuması düşer: hata cümlesi, nöbet karosu YOK (sahte KİLİTLİ yok), sayaç ve boş durum YOK', async () => {
    yanit({ sinyal: { data: undefined, error: { status: 503, message: 'progress down' } }, sezon: { data: SEZON }, order: { data: ORDER } });
    const r = await kur();
    expect(idVar(r, 'dolap-hata-nobet')).toBe(true);
    expect(metinler(r)).toContain('progress down');
    expect(idVar(r, 'dolap-ray-nobet')).toBe(false);
    expect(idVar(r, 'dolap-sayac')).toBe(false);
    expect(idVar(r, 'dolap-bos')).toBe(false);
    expect(idVar(r, 'dolap-ray-kavsak')).toBe(true);
    expect(idVar(r, 'dolap-ray-muhur')).toBe(true);
  });

  it('Order okuması düşer: "Join an Order" UYDURULMAZ, hata söylenir', async () => {
    yanit({ sinyal: { data: SINYAL }, sezon: { data: SEZON }, order: new Error('ağ yok') });
    const r = await kur();
    expect(idVar(r, 'dolap-hata-muhur')).toBe(true);
    expect(metinler(r)).toContain('ağ yok');
    expect(metinler(r)).not.toContain(dt('locker.key.seal.noOrder'));
    expect(idVar(r, 'dolap-ray-muhur')).toBe(false);
    expect(idVar(r, 'dolap-sayac')).toBe(false);
  });

  it('biçimsiz sezon yanıtı da HATADIR (boş ray değil)', async () => {
    yanit({ sinyal: { data: SINYAL }, sezon: { data: { available: true, tiers: 'x' } }, order: { data: ORDER } });
    const r = await kur();
    expect(idVar(r, 'dolap-hata-kavsak')).toBe(true);
    expect(idVar(r, 'dolap-ray-kavsak')).toBe(false);
    expect(idVar(r, 'dolap-sayac')).toBe(false);
  });

  it('üçü düşer: üç hata cümlesi; alt başlık ve lore yine konuşur', async () => {
    yanit({ sinyal: new Error('a'), sezon: new Error('b'), order: new Error('c') });
    const r = await kur();
    for (const ray of DOLAP_RAYLARI) expect(idVar(r, `dolap-hata-${ray}`)).toBe(true);
    expect(bul(r, 'dolap-karo-hal').length).toBe(0);
    expect(idVar(r, 'dolap-bos')).toBe(false);
    expect(metinler(r)).toEqual(expect.arrayContaining([dt('locker.subtitle'), dt('locker.lore')]));
  });

  it('hiçbir hâlde ham anahtar basılmaz (metin ve erişim etiketi)', async () => {
    const hal: Array<{ sinyal: Yanit; sezon: Yanit; order: Yanit }> = [
      { sinyal: { data: SINYAL }, sezon: { data: SEZON }, order: { data: ORDER } },
      { sinyal: { data: { currentStreak: 0, longestStreak: 0 } }, sezon: { data: { available: false } }, order: { data: { available: false } } },
      { sinyal: new Error('x'), sezon: { data: undefined, error: { message: 'y' } }, order: new Error('z') },
    ];
    for (const y of hal) {
      yanit(y);
      const r = await kur();
      expect(metinler(r).filter(x => HAM_ANAHTAR.test(x))).toEqual([]);
      const etiketler = r.root
        .findAll(n => typeof n.type === 'string' && typeof n.props?.accessibilityLabel === 'string')
        .flatMap(n => [n.props.accessibilityLabel, n.props.accessibilityHint ?? '']);
      expect(etiketler.filter((x: string) => /locker\.[a-z]/.test(x))).toEqual([]);
    }
  });

  it('reçete cümlesi yardımcıları: argümansız anahtar düz, argümanlı biçimli', () => {
    expect(anahtarCumlesi(muhurKarosu(null))).toBe(dt('locker.key.seal.noOrder'));
    expect(anahtarCumlesi(muhurKarosu(4))).toBe('4 sealed');
    expect(karoErisimEtiketi(muhurKarosu(4))).toBe(
      dtf('locker.a11y.tile', dt('locker.state.earned'), dt('locker.goto.seal'), '4 sealed'),
    );
  });
});
