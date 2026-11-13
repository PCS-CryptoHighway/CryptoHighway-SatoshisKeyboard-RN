/**
 * R-5 · P06 `zamana-yayma` (TRAIN-ESLIK dalga 1) — iOS `SKKalipZamanaYayma` + `SKP06Parcalari` + `SKP06Karnesi` ikizine ve
 * Server'a çivili.
 *   Z1 karne saf sunumu = iOS nöbeti `sk_ikiplan_karne_p06b_guard.py`nin KENDİ GIRDI → BEKLENEN tablosu (iOS'tan `git show`,
 *      veri bloğu `python3 -I`): 8 karne vakası EN+TR (BTC/SOL/ETH/eksik/plansız/BTC TR/gerçek vektör S3/d1 kenarı) +
 *      6 `fiyat(_:dil:hane:)` vektörü. Satır satır, hücre hücre, rol rol.
 *   Z2 iOS kaynağının kuralları: P14 kip anahtarları · kurulum sabit adları · önizleme ritmi (15 sn, 400 ms) · çift dokunuş
 *      3 sn · adet hanesi tablosu · plan rolleri (now menekşe, spread veri) · kare 3 satır sırası · özet sırası · sayaç.
 *   Z3 Server: P06 `zamana-yayma` yayında; sabitler → kurulum; tur gövdesi = `ZamanaYaymaKarariSemasi`, önizleme sorgusu =
 *      `ZamanaYaymaOnizlemeSorgusuSemasi`; fikstürler üretilmiş okuyucudan geçer; P14 dersi P06 değil.
 *   Z4 görünüm: kurulum (segmentler sabitten, OFFLINE/seçim kilidi, önizleme özet + coin fiyatı, bayat önizleme «—», START
 *      gövdesi) · koşan sefer (tablo, PICK, sayaç, LIVE, fark, grafik katmanları, okuma hatası «—», LEAVE çift dokunuş) · TR · karne bölümü.
 *   Z5 doktrin: P06 dosyalarında istek yolu, `* 100` / `/ 100`, `toUpperCase` yok.
 *   Z6 kayıt satırları: `zamana-yayma` kayıtlı; ders düzeyinde yalnız P06 kipi oynanır (P14 değil); P06 karne bölümü bağlı.
 */
import React from 'react';
// X218: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'adres_yok', isConnected: false, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));
const mockGrafik: { p: Array<Record<string, unknown>> } = { p: [] };
jest.mock('../grafik/TrainGrafigi', () => ({
  TrainGrafigi: (p: Record<string, unknown>) => { mockGrafik.p.push(p); return null; },
}));
const mockBesleme: { hal: string } = { hal: 'canli' };
jest.mock('../../../terminal/SkPazarListesi', () => ({
  useTerminalBesleme: () => ({ hal: mockBesleme.hal, fiyat: null, yasMs: null }),
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../kalip/zamanaYayma/sunum';
import { P06_KURULUM, P14_AYIRT_EDICI, p14Mu, yaymaKurulumu, zamanaYaymaOynanirMi } from '../kalip/zamanaYayma/kip';
import { KalipZamanaYayma } from '../kalip/zamanaYayma';
import { ONIZLEME_ARALIGI_MS, ONIZLEME_ERTELEMESI_MS, onizlemeHataBeklemesi } from '../kalip/zamanaYayma/P06';
import { P06Karnesi } from '../kalip/zamanaYayma/IkiPlanTablosu';
import { IKI_DOKUNUS_SURESI_SN } from '../parcalar/SkIkiDokunusTusu';
import { gorunurOku, onizlemeOku } from '../tipler/zamana-yayma';
import { KALIP_KAYDI, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi, oynanirMi } from '../bicim';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import type { OnizlemeSorgusu, TrainHatasi } from '../servis';
import type { DersDetay, HamNesne, Sefer, Tur } from '../tipler';

const D = path.resolve(__dirname, '..');
const IOS = kardesKaynak('IOS');
const SERVER = kardesKaynak('Server');
const git = (k: { kok: string; ref: string }, yol: string): string | null => {
  const r = spawnSync('git', ['-C', k.kok, 'show', `${k.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const serverVar = spawnSync('git', ['-C', SERVER.kok, 'rev-parse', '--git-dir']).status === 0;
const olcumlu = (kosul: boolean, ad: string) => (baslik: string, f: () => Promise<void> | void) =>
  (kosul ? it : it.skip)(`${baslik}${kosul ? '' : ` — ⚪ ölçülemedi (${ad} yok)`}`, async () => { await f(); });
const dilde = (d: 'en' | 'tr') => { (i18next as { language: string }).language = d; };
const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
const TR = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;
const IOS_KALIP = 'CryptoHighway/SK/Train/Kalip/SKKalipZamanaYayma.swift';
const IOS_PARCA = 'CryptoHighway/SK/Train/SKP06Parcalari.swift';
const IOS_KARNE = 'CryptoHighway/SK/Train/SKP06Karnesi.swift';
const IOS_P14 = 'CryptoHighway/SK/Train/SKP14Parcalari.swift';

// ── Z1 · iOS 06b nöbetinin tablosu ─────────────────────────────────────────

type Beklenen = Record<string, unknown> | null;
const iosTablosu = (): { GIRDI: { karne: Array<{ dil: 'en' | 'tr'; ucretOrani: number | null; karne: HamNesne }>; fiyat: Array<[number, 'en' | 'tr', number]> }; BEKLENEN: { karne: Beklenen[]; fiyat: string[] } } => {
  const src = git(IOS, 'tools/numbers/sk_ikiplan_karne_p06b_guard.py')!;
  const bas = src.indexOf('def plan(');
  const son = src.indexOf('\ndef oku(', bas);
  const blok = src.slice(bas, son);
  const r = spawnSync('python3', ['-I', '-c', `import json\n${blok}\nprint(json.dumps({"GIRDI": GIRDI, "BEKLENEN": BEKLENEN}))`], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};
/** iOS probe'unun çıktı biçimi (`sk_ikiplan_karne_p06b_probe.swift`): hücre = [etiket, şimdi, rol, parçalı, rol]. */
const kanon = (k: S.P06Karne | null) => {
  if (!k) return null;
  const satir = (s: S.TabloSatiri) => [s.etiket, s.simdi.metin, s.simdi.rol, s.parcali.metin, s.parcali.rol];
  return {
    rozet: k.rozet, ondeEtiketi: k.ondeEtiketi, onde: k.onde ? [k.onde.metin, k.onde.rol] : null, fark: k.fark, alt: k.alt,
    ust: k.ust.map(satir), alt2: k.alt2.map(satir), dipTepe: [k.dipTepeEtiketi, k.dipTepe], secim: k.secim, secimAnahtari: k.secimAnahtari,
  };
};

describe('Z1 karne = iOS sk_ikiplan_karne_p06b GIRDI → BEKLENEN', () => {
  afterEach(() => dilde('en'));
  olcumlu(iosVar, 'iOS')(`8 karne vakası EN+TR + 6 fiyat vektörü (iOS ${IOS.ref})`, () => {
    const { GIRDI: G, BEKLENEN: B } = iosTablosu();
    expect(G.karne.length).toBe(8);
    G.karne.forEach((g, i) => {
      dilde(g.dil);
      const gercek = kanon(S.p06Karnesi(g.karne, g.ucretOrani));
      const b = B.karne[i];
      if (b === null) { expect([i, gercek]).toEqual([i, null]); return; }
      expect(gercek).not.toBeNull();
      for (const alan of Object.keys(b)) expect([i, alan, (gercek as Record<string, unknown>)[alan]]).toEqual([i, alan, b[alan]]);
    });
    G.fiyat.forEach(([f, d, h], i) => { dilde(d); expect([i, S.fiyatHane(f, h)]).toEqual([i, B.fiyat[i]]); });
  });
  olcumlu(iosVar, 'iOS')('karne kuralları iOS kaynağında: başlık defterden · gap cümleden · tabloda PICK yok · not şablonla', () => {
    const k = git(IOS, IOS_KARNE)!;
    expect(k).toContain('if case .nesne(let df)? = k["defterFarki"] { onde = metin(df["onde"]) } else { onde = metin(s["onde"]) }');
    expect(k).toContain('if case .nesne(let d)? = o["degerler"], case .nesne(let g)? = d["gap"]');
    expect(k).toContain('SKIkiPlanTablosu(satirlar: k.ust.map(Self.tabloSatiri), ek: k.alt2.map(Self.tabloSatiri),');
    expect(k).toContain('(karne["not"]?.dizi ?? []).compactMap(SKCumleSatiri.init).compactMap { $0.metin(sablonlar) }');
    // Pilot `kaba` (:417): eşik 1000 HARİÇ (iOS `f > 1000`).
    expect(k).toContain('SKSayi.fiyat(f, dil: dil, hane: f > 1000 ? 0 : 2)');
    expect([S.kaba(1000), S.kaba(1000.4), S.kaba(999.995)]).toEqual(['$1,000.00', '$1,000', '$1,000.00']);
  });
});

// ── Z2 · iOS kaynağının kuralları ───────────────────────────────────────────

describe('Z2 iOS kaynağı', () => {
  afterEach(() => dilde('en'));
  olcumlu(iosVar, 'iOS')('P14 kip anahtarları = iOS SKP14Kip; kurulum sabitleri = SKYaymaKurulumu', () => {
    const p14 = git(IOS, IOS_P14)!;
    const kume = (ad: string) => [...new RegExp(`static let ${ad}: Set<String> = \\[([^\\]]*)\\]`).exec(p14)![1].matchAll(/"(\w+)"/g)].map(x => x[1]);
    expect(kume('ayirtEdici')).toEqual([...P14_AYIRT_EDICI]);
    expect(kume('p06Kurulum')).toEqual([...P06_KURULUM]);
    // Hepsi gerekir: P14 anahtarlarının bir kısmı P14 yapmaz; P06 kurulum anahtarı varsa P14 değildir.
    expect(p14Mu(P14_AYIRT_EDICI.slice(0, 6))).toBe(false);
    expect(p14Mu([...P14_AYIRT_EDICI])).toBe(true);
    expect(p14Mu([...P14_AYIRT_EDICI, 'KUR_MUM_N'])).toBe(false);
    const kal = git(IOS, IOS_KALIP)!;
    const yap = kal.slice(kal.indexOf('struct SKYaymaKurulumu'));
    const okunan = [...yap.matchAll(/(?:liste|metin|tam)\("(\w+)"\)/g)].map(x => x[1]);
    expect(okunan).toEqual(['SEMBOLLER', 'TUTARLAR', 'PARCALAR', 'ARALIKLAR', 'CFG_SYM', 'CFG_AMOUNT', 'CFG_N', 'CFG_IV', 'KUR_MUM_IV', 'KUR_MUM_N']);
  });
  olcumlu(iosVar, 'iOS')('ritim ve süreler: önizleme 15 sn · erteleme 400 ms · LEAVE onayı 3 sn', () => {
    const kal = git(IOS, IOS_KALIP)!;
    expect(Number(/static let onizlemeAraligi: TimeInterval = (\d+)/.exec(kal)![1]) * 1000).toBe(ONIZLEME_ARALIGI_MS);
    expect(Number(/static let onizlemeErtelemesi: Duration = \.milliseconds\((\d+)\)/.exec(kal)![1])).toBe(ONIZLEME_ERTELEMESI_MS);
    expect(Number(/static let birakOnaySuresi: TimeInterval = (\d+)/.exec(kal)![1])).toBe(IKI_DOKUNUS_SURESI_SN);
    // Hata beklemesi: 429 tek tik; öteki en az aralık, üstü geri çekilme.
    expect(kal).toContain('case .sinirli: deneme = 0');
    expect(kal).toContain('max(Self.onizlemeAraligi, IstekGeriCekilme.gecikme(');
    expect(onizlemeHataBeklemesi({ tur: 'sinirli' } as TrainHatasi, 0, 0.5)).toBe(15_000);
    expect(onizlemeHataBeklemesi({ tur: 'ulasilamadi' } as TrainHatasi, 1, 0)).toBe(15_000);
    expect(onizlemeHataBeklemesi({ tur: 'ulasilamadi' } as TrainHatasi, 9, 1)).toBeGreaterThanOrEqual(15_000);
  });
  olcumlu(iosVar, 'iOS')('adet hanesi = SKIkiPlanSaf; plan rolleri now menekşe · spread veri; kare 3 satır sırası; özet sırası', () => {
    const par = git(IOS, IOS_PARCA)!;
    const hane = Object.fromEntries([...par.matchAll(/case "(\w+)": return (\d+)/g)].map(x => [x[1], Number(x[2])]));
    expect(hane).toEqual({ BTC: 6, ETH: 5, SOL: 3 });
    expect(/default: return (\d+)/.exec(par.slice(par.indexOf('static func adetHanesi')))![1]).toBe('6');
    for (const [s, h] of [['BTCUSDT', 6], ['ETHUSDT', 5], ['SOLUSDT', 3], ['JUPUSDT', 6]] as const) expect([s, S.adetHanesi(s)]).toEqual([s, h]);
    expect(par).toContain('static var karsilastirmaRengi: Color { .rdlMenekse }');
    expect(par).toMatch(/case \.spread: return \.rdlVeri/);
    expect(S.PLAN_ROLU).toEqual({ now: 'menekse', spread: 'veri' });
    const sunum = par.slice(par.indexOf('static func satirlar('));
    const anahtarlar = [...sunum.slice(0, sunum.indexOf('\n    }\n')).matchAll(/AppLocale\.t\("(sk\.train\.ikiplan\.\w+)"/g)].map(x => x[1]);
    expect(anahtarlar).toEqual(['sk.train.ikiplan.ortUcret', 'sk.train.ikiplan.nakit', 'sk.train.ikiplan.deger', 'sk.train.ikiplan.net', 'sk.train.ikiplan.enKotuKisa']);
    const g = gorunurOku.P06(kosu())!;
    expect(S.canliSatirlar(g, true, 'FEE').map(s => s.etiket)).toEqual([EN['sk.train.ikiplan.ortUcret'], 'BTC', EN['sk.train.ikiplan.nakit'], EN['sk.train.ikiplan.deger'], 'FEE', EN['sk.train.ikiplan.net'], EN['sk.train.ikiplan.enKotuKisa']]);
    const kal = git(IOS, IOS_KALIP)!;
    const ozet = kal.slice(kal.indexOf('private func ozet('), kal.indexOf('private func kilitSebebi('));
    expect([...ozet.matchAll(/SKKotasyonSatiri\(etiket: (?:SKIkiPlan\.(\w+)\.ad|AppLocale\.t\("([\w.]+)")/g)].map(x => x[1] ?? x[2]))
      .toEqual(['now', 'spread', 'sk.train.yayma.ucret', 'sk.train.yayma.takvim', 'sk.train.yayma.biter']);
    expect(S.ozetSatirlari(null, PLAN).map(s => s.etiket)).toEqual([EN['sk.train.ikiplan.simdi'], EN['sk.train.ikiplan.parcali'], EN['sk.train.yayma.ucret'], EN['sk.train.yayma.takvim'], EN['sk.train.yayma.biter']]);
  });
  olcumlu(iosVar, 'iOS')('sayaç: sure biçimi · SIRADAKİ/BİTİŞ · 0\'da WAITING FOR PRICE / ENDING… (iOS kaynağı + davranış)', () => {
    const par = git(IOS, IOS_PARCA)!;
    expect(par).toContain('guard s >= 3_600 else { return String(format: "%02d:%02d", dk, sn) }');
    const kal = git(IOS, IOS_KALIP)!;
    expect(kal).toMatch(/kalanMs > 0 \? SKIkiPlanSunum\.sure\(kalanMs\)\s*: g\.siradakiParcaMs != nil \? AppLocale\.t\("sk\.train\.ikiplan\.fiyatBekleniyor"[\s\S]*?: g\.turBitisMs == nil \? AppLocale\.t\("sk\.train\.ikiplan\.kapaniyor"/);
    expect([S.sure(59_999), S.sure(3_599_999), S.sure(3_600_000), S.sure(-5), S.sure(NaN)]).toEqual(['00:59', '59:59', '01:00', '00:00', '00:00']);
    const alti = 6 * 86_400_000 + 23 * 3_600_000 + 59 * 60_000 + 59_000;
    expect(S.sure(alti)).toBe('6d 23:59');
    dilde('tr');
    expect(S.sure(alti)).toBe('6 gün 23:59');
    dilde('en');
    expect(S.sayac({ siradakiParcaMs: 10, planBitisMs: 99, turBitisMs: null })).toEqual({ etiket: EN['sk.train.ikiplan.siradaki'], hedefMs: 10 });
    expect(S.sayac({ siradakiParcaMs: null, planBitisMs: 99, turBitisMs: null })).toEqual({ etiket: EN['sk.train.ikiplan.bitiseKalan'], hedefMs: 99 });
    expect(S.sayacMetni({ siradakiParcaMs: 1_000, planBitisMs: 9e9, turBitisMs: null }, 2_000)).toBe(EN['sk.train.ikiplan.fiyatBekleniyor']);
    expect(S.sayacMetni({ siradakiParcaMs: null, planBitisMs: 1_000, turBitisMs: null }, 2_000)).toBe(EN['sk.train.ikiplan.kapaniyor']);
    expect(S.sayacMetni({ siradakiParcaMs: null, planBitisMs: 1_000, turBitisMs: 1_500 }, 2_000)).toBe('00:00');
    expect(S.sayacMetni({ siradakiParcaMs: 62_000, planBitisMs: 9e9, turBitisMs: null }, 2_000)).toBe('01:00');
  });
  olcumlu(iosVar, 'iOS')('aralikUzun = pilot ivAd (iOS kaynağı) EN+TR; kilit sırası süren → besleme → seçim', () => {
    const kal = git(IOS, IOS_KALIP)!;
    expect(kal).toMatch(/if suruyor \{ return [^\n]*suruyorSatir[\s\S]*?if durum != \.canli \|\| onizlemeCevrimdisi\(sembol\)[^\n]*cevrimdisi[\s\S]*?if secim == nil \{ return [^\n]*secimYok/);
    expect(['1m', '1h', '4h', '1d', '2d', 'x'].map(S.aralikUzun)).toEqual(['1 MIN', '1 HOUR', '4 HOURS', '1 DAY', '2 DAYS', 'x']);
    dilde('tr');
    expect(['1m', '1h', '4h', '1d'].map(S.aralikUzun)).toEqual(['1 DK', '1 SAAT', '4 SAAT', '1 GÜN']);
    dilde('en');
    expect([S.kilitSebebi(true, false, true, null), S.kilitSebebi(false, false, false, 'now'), S.kilitSebebi(false, true, true, 'now'), S.kilitSebebi(false, true, false, null), S.kilitSebebi(false, true, false, 'spread')])
      .toEqual(['suruyorSatir', 'cevrimdisi', 'cevrimdisi', 'secimYok', null]);
  });
});

// ── Z3 · Server ────────────────────────────────────────────────────────────

const sunucuDersi = (id: string) => JSON.parse(git(SERVER, `src/content/sk/train/dersler/${id.toLowerCase()}.json`)!) as {
  kalip: string; durum: string; sabitler: DersDetay['sabitler']; metin: { en: { sonucCumleleri: Record<string, string> } };
};
const semaAlanlari = (kaynak: string, ad: string): string[] => {
  const m = new RegExp(`export const ${ad} = z\\s*\\.object\\(\\{([\\s\\S]*?)\\}\\)`).exec(kaynak)!;
  return [...m[1].replace(/\/\*\*[\s\S]*?\*\//g, '').matchAll(/^\s*(\w+):/gm)].map(x => x[1]);
};

describe('Z3 Server', () => {
  olcumlu(serverVar, 'Server')('P06 zamana-yayma yayında; sabitler → kurulum; P14 dersi P06 kipi değil', () => {
    const d = sunucuDersi('P06');
    expect([d.kalip, d.durum]).toEqual(['zamana-yayma', 'yayinda']);
    expect(yaymaKurulumu(d.sabitler)).toEqual({
      semboller: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'], tutarlar: [1000, 5000, 10000], parcalar: [4, 7, 10, 14], araliklar: ['1m', '1h', '4h', '1d'],
      varsayilanSembol: 'BTCUSDT', varsayilanTutar: 5000, varsayilanParca: 7, varsayilanAralik: '1d', kurulumAraligi: '1h', kurulumMumSayisi: 24,
    });
    expect(p14Mu(Object.keys(d.sabitler))).toBe(false);
    expect(zamanaYaymaOynanirMi(d.sabitler)).toBe(true);
    const p14 = sunucuDersi('P14');
    expect(p14.kalip).toBe('zamana-yayma');
    expect(p14Mu(Object.keys(p14.sabitler))).toBe(true);
    expect(zamanaYaymaOynanirMi(p14.sabitler)).toBe(false);
    // Okunamayan sabit → kurulum yok (uydurma yok).
    expect(yaymaKurulumu({ ...d.sabitler, PARCALAR: { deger: '4,x' } } as unknown as DersDetay['sabitler'])).toBeNull();
    expect(yaymaKurulumu({ ...d.sabitler, CFG_N: undefined } as unknown as DersDetay['sabitler'])).toBeNull();
  });
  olcumlu(serverVar, 'Server')('START gövdesi = ZamanaYaymaKarariSemasi · önizleme sorgusu = ZamanaYaymaOnizlemeSorgusuSemasi', async () => {
    const kalip = git(SERVER, 'src/features/sk-train/kalip/zamana-yayma.ts')!;
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')!;
    jest.useFakeTimers({ now: SIMDI });
    mockBesleme.hal = 'canli';
    const { r, turlar, sorgular } = await kur({});
    await act(async () => { jest.advanceTimersByTime(ONIZLEME_ERTELEMESI_MS); await Promise.resolve(); await Promise.resolve(); });
    await bas(r, 'p06-secim-spread');
    await basIn(r, 'p06-baslat');
    expect(turlar).toHaveLength(1);
    expect(Object.keys(turlar[0]).sort()).toEqual(semaAlanlari(kalip, 'ZamanaYaymaKarariSemasi').sort());
    expect(Object.keys(sorgular[0]).sort()).toEqual(semaAlanlari(sema, 'ZamanaYaymaOnizlemeSorgusuSemasi').sort());
    await act(async () => { r.unmount(); });
    jest.useRealTimers();
  });
  it('fikstürler Server şeklinde: üretilmiş okuyucudan geçer', () => {
    expect(onizlemeOku.P06(onizleme())).not.toBeNull();
    expect(gorunurOku.P06(kosu())).not.toBeNull();
  });
});

// ── Z4 · görünüm ───────────────────────────────────────────────────────────

const SIMDI = 1_790_300_000_000;
const PLAN: S.Plan = { sembol: 'BTCUSDT', tutar: 5000, parca: 7, aralik: '1d' };
/** Server `ZamanaYaymaOnizlemeDto` biçimi (sayılar pilot ölçeğinde; şekil `onizlemeOku.P06` ile sınanır). */
const onizleme = (o: Record<string, unknown> = {}) => ({
  kalip: 'zamana-yayma', plan: PLAN, varsayilan: PLAN,
  secenekler: { semboller: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'], tutarlar: [1000, 5000, 10000], parcalar: [4, 7, 10, 14], araliklar: ['1m', '1h', '4h', '1d'] },
  hepsiSimdiUsd: 4995.004995004995, parcaUsd: 714.2857142857143, ucret: { now: 4.995004995004995, spread: 4.999999999999999 }, ucretOrani: 0.001,
  aralikMs: 86_400_000, bitisMs: SIMDI + 7 * 86_400_000,
  canli: { BTCUSDT: { fiyat: 84604.65, zamanMs: SIMDI }, ETHUSDT: { fiyat: 3312.4, zamanMs: SIMDI }, SOLUSDT: null }, ...o,
});
/** Server `ZamanaYaymaGorunurDurum` biçimi (S-P06 kare 3; şekil `gorunurOku.P06` ile sınanır). */
const kosu = (o: Record<string, unknown> = {}) => ({
  plan: { ...PLAN, secim: 'spread' }, parca: 3, toplamParca: 7, baslangicMs: SIMDI - 2 * 86_400_000, planBitisMs: SIMDI + 5 * 86_400_000,
  turBitisMs: null, siradakiParcaMs: SIMDI + 9_000_000, dip: 83980.1, tepe: 85120.4,
  planlar: {
    now: { ort: 84689.25, adet: 0.059039, nakit: 0, ucret: 5, deger: 4950.12, net: -54.88, enKotu: -80.5 },
    spread: { ort: 84120.4, adet: 0.025462, nakit: 2857.14, ucret: 2.14, deger: 5001.3, net: 1.3, enKotu: -12.4 },
  },
  dolumlar: {
    now: [{ zamanMs: SIMDI - 2 * 86_400_000, fiyat: 84604.65, usd: 4995, adet: 0.059039 }],
    spread: [0, 1, 2].map(i => ({ zamanMs: SIMDI - (2 - i) * 86_400_000, fiyat: 84604.65 - i * 300, usd: 713.57, adet: 0.008487 })),
  },
  fark: 56.18, grafik: { aralik: '1h', baslangicMs: SIMDI - 2 * 86_400_000 }, canli: { fiyat: 84300.5, zamanMs: SIMDI }, ...o,
});
const turOf = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'zamana-yayma', durum: 'ACIK', sembol: 'BTCUSDT', aralik: '1d', acilisMumMs: null, kapanisMumMs: null,
  karar: {}, sonuc: null, netP1x: null, ucretP1x: 0, oyuncuKarari: false, kararAni: null, kapatan: null, sinyalId: null,
  olusturuldu: '2026-10-01T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: kosu(), ...o,
});
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P06', durum: 'ACIK', baslangicP1x: 500_000, bakiyeP1x: 500_000, hedefTur: 1, bitenTur: 0, acildi: '2026-10-01T09:00:00.000Z', bitti: null,
  turlar: [], karne: null, siradakiTur: null, ...o,
} as Sefer);
const dersOf = (): DersDetay => {
  const d = serverVar ? sunucuDersi('P06') : null;
  return { id: 'P06', kalip: 'zamana-yayma', sabitler: d?.sabitler ?? {}, sonucCumleleri: d?.metin.en.sonucCumleleri ?? {} } as unknown as DersDetay;
};
const kur = async (o: { tur?: Tur | null; okumaHatasi?: TrainHatasi | null; onizlemeCevabi?: () => unknown; ders?: DersDetay; etkin?: boolean }) => {
  const turlar: HamNesne[] = [];
  const kararlar: Array<[string, unknown]> = [];
  const sorgular: OnizlemeSorgusu[] = [];
  const tur = o.tur ?? null;
  const baglam: KalipBaglami = {
    ders: o.ders ?? dersOf(), sefer: seferOf({ turlar: tur ? [tur] : [] }), tur,
    turAc: async k => { turlar.push(k); return null; },
    kararVer: async (id, k) => { kararlar.push([id, k]); return null; },
    okumaHatasi: o.okumaHatasi ?? null, yenidenSor: () => undefined, etkin: o.etkin ?? true, gorunurDurum: tur?.gorunurDurum ?? null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown, sorgu?: OnizlemeSorgusu) => {
      sorgular.push(sorgu ?? {});
      const v = coz((o.onizlemeCevabi ?? onizleme)());
      return v === null ? { hata: { tur: 'ulasilamadi' } } : { veri: v };
    }) as unknown as KalipBaglami['onizleme'],
  };
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipZamanaYayma baglam={baglam} />); });
  return { r, turlar, kararlar, sorgular };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const dugum = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string');
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => dugum(r, id).length;
const yazi = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => {
  const d = r.root.findAll(n => n.props.testID === id && (n.type as unknown) === 'Text')[0];
  return d.props.children as string;
};
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPress === 'function')[0];
  await act(async () => { n.props.onPress(); await Promise.resolve(); });
};
const basIn = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPressIn === 'function')[0];
  await act(async () => { n.props.onPressIn(); await Promise.resolve(); });
};
const onizlemeGelsin = async () => {
  await act(async () => { jest.advanceTimersByTime(ONIZLEME_ERTELEMESI_MS); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
};
/** Tablo satırları metin olarak: [etiket, şimdi, parçalı]. */
const tabloMetni = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => n.props.testID === `${id}-satir` && typeof n.type === 'string').map(s =>
    s.findAll(n => (n.type as unknown) === 'Text' && typeof n.props.children === 'string').map(n => n.props.children as string));
const segmentAltlari = (r: ReactTestRenderer.ReactTestRenderer, id: string) =>
  r.root.findAll(n => typeof n.props.testID === 'string' && n.props.testID.startsWith(`${id}-`) && typeof n.type === 'string' && n.props.accessibilityValue !== undefined)
    .map(n => [n.props.accessibilityLabel, n.props.accessibilityValue?.text ?? null]);

describe('Z4 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers({ now: SIMDI }); dilde('en'); mockGrafik.p = []; mockBesleme.hal = 'canli'; });
  afterEach(() => jest.useRealTimers());

  olcumlu(serverVar, 'Server')('kurulum: segmentler ders sabitlerinden, varsayılanlar seçili; seçim yok → START kilitli + sebep', async () => {
    const { r } = await kur({});
    expect(say(r, 'p06-kurulum')).toBe(1);
    expect(dugum(r, 'p06-coin-BTCUSDT')[0].props.accessibilityState).toEqual({ selected: true, disabled: false });
    expect(dugum(r, 'p06-tutar-5000')[0].props.accessibilityState.selected).toBe(true);
    expect(dugum(r, 'p06-parca-7')[0].props.accessibilityState.selected).toBe(true);
    expect(dugum(r, 'p06-aralik-1d')[0].props.accessibilityState.selected).toBe(true);
    expect(r.root.findAll(n => typeof n.props.testID === 'string' && /^p06-tutar-\d+$/.test(n.props.testID) && typeof n.type === 'string').map(n => n.props.accessibilityLabel))
      .toEqual(['$1,000.00', '$5,000.00', '$10,000.00']);
    expect(r.root.findAll(n => typeof n.props.testID === 'string' && /^p06-aralik-/.test(n.props.testID) && typeof n.type === 'string').map(n => n.props.accessibilityLabel))
      .toEqual(['1M', '1H', '4H', '1D']);
    expect(dugum(r, 'p06-secim-now')[0].props.accessibilityState.selected).toBe(false);
    expect(dugum(r, 'p06-secim-spread')[0].props.accessibilityState.selected).toBe(false);
    expect(yazi(r, 'p06-kilit')).toBe(EN['sk.train.yayma.secimYok']);
    expect(r.root.findAll(n => n.props.testID === 'p06-baslat' && n.props.acik !== undefined)[0].props.acik).toBe(false);
    // Kurulum grafiği sunucunun sabitinden: 1h · 24 mum; sembol kısa ad.
    expect(mockGrafik.p.at(-1)).toMatchObject({ sembol: 'BTC', aralik: '1h', mumSayisi: 24 });
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('önizleme: 400 ms sonra · özet 5 satır sunucudan · coin fiyatı · seçim değişince «—» (bayat yok)', async () => {
    const { r, sorgular } = await kur({});
    expect(sorgular).toHaveLength(0);
    const ozet = () => r.root.findAll(n => n.props.testID === 'p06-ozet' && typeof n.type === 'string')[0]
      .findAll(n => (n.type as unknown) === 'Text' && typeof n.props.children === 'string').map(n => n.props.children as string);
    expect(ozet().filter((_, i) => i % 2 === 1)).toEqual(['—', '—', '—', '—', '—']);
    // Erteleme 400 ms: peş peşe dokunuşlar tek istek (son seçim).
    await act(async () => { jest.advanceTimersByTime(ONIZLEME_ERTELEMESI_MS - 1); await Promise.resolve(); });
    expect(sorgular).toHaveLength(0);
    await bas(r, 'p06-parca-10');
    await bas(r, 'p06-parca-7');
    await act(async () => { jest.advanceTimersByTime(ONIZLEME_ERTELEMESI_MS - 1); await Promise.resolve(); });
    expect(sorgular).toHaveLength(0);
    await onizlemeGelsin();
    expect(sorgular).toEqual([{ sembol: 'BTCUSDT', tutar: 5000, parca: 7, aralik: '1d' }]);
    const o = ozet();
    expect(o.slice(0, 8)).toEqual([EN['sk.train.ikiplan.simdi'], '$4,995.00 at START', EN['sk.train.ikiplan.parcali'], '7 × $714.29', EN['sk.train.yayma.ucret'], '-$5.00', EN['sk.train.yayma.takvim'], 'now, then every 1 DAY']);
    expect(o[9]).toMatch(/^≈ /);
    expect(segmentAltlari(r, 'p06-coin')).toEqual([['BTC', '$84,604.65'], ['ETH', '$3,312.40'], ['SOL', '—']]);
    // 15 sn sonra yeniden sorar.
    await act(async () => { jest.advanceTimersByTime(ONIZLEME_ARALIGI_MS); await Promise.resolve(); await Promise.resolve(); });
    expect(sorgular).toHaveLength(2);
    // Seçim değişince eski önizleme şimdiki seçimle eşleşmez → «—».
    await bas(r, 'p06-parca-14');
    expect(ozet().filter((_, i) => i % 2 === 1)).toEqual(['—', '—', '—', '—', '—']);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('OFFLINE: besleme canlı değil → kilit «OFFLINE», coin altı «—»; önizleme seçili coine canlı fiyat yok derse de kilit', async () => {
    mockBesleme.hal = 'sonIslem';
    const a = await kur({});
    await onizlemeGelsin();
    expect(yazi(a.r, 'p06-kilit')).toBe(EN['sk.train.yayma.cevrimdisi']);
    expect(segmentAltlari(a.r, 'p06-coin').map(x => x[1])).toEqual(['—', '—', '—']);
    await act(async () => { a.r.unmount(); });
    mockBesleme.hal = 'canli';
    const b = await kur({});
    await onizlemeGelsin();
    await bas(b.r, 'p06-secim-now');
    expect(say(b.r, 'p06-bilinmez')).toBe(1);
    await bas(b.r, 'p06-coin-SOLUSDT');
    expect(yazi(b.r, 'p06-kilit')).toBe(EN['sk.train.yayma.cevrimdisi']);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('etkin değilken (arkada / örtülü) önizleme sorulmaz', async () => {
    const { r, sorgular } = await kur({ etkin: false });
    await onizlemeGelsin();
    await act(async () => { jest.advanceTimersByTime(60_000); });
    expect(sorgular).toHaveLength(0);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('START: seçimle açılır, gövde seçilen plan + secim; kilitliyken basış istek atmaz', async () => {
    const { r, turlar } = await kur({});
    await onizlemeGelsin();
    await basIn(r, 'p06-baslat');
    expect(turlar).toHaveLength(0);
    await bas(r, 'p06-tutar-10000');
    await bas(r, 'p06-aralik-4h');
    await bas(r, 'p06-secim-now');
    await basIn(r, 'p06-baslat');
    expect(turlar).toEqual([{ sembol: 'BTCUSDT', tutar: 10000, parca: 7, aralik: '4h', secim: 'now' }]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('koşan sefer: başlık · SLICE 3/7 · sayaç · LIVE · tablo + PICK · fark · grafik katmanları · karakter satırı', async () => {
    const { r } = await kur({ tur: turOf() });
    expect(say(r, 'p06-kurulum')).toBe(0);
    expect(say(r, 'p06-kosu')).toBe(1);
    expect(yazi(r, 'p06-kosu-basligi')).toBe('BTC · $5,000.00 · 7 × 1D');
    expect(metin(r)).toContain('SLICE 3 / 7');
    expect(metin(r)).toContain(EN['sk.train.ikiplan.siradaki']);
    expect(yazi(r, 'p06-sayac')).toBe('02:30');
    expect(yazi(r, 'p06-canli')).toBe('$84,300.50');
    expect(metin(r)).toContain('LIVE BTC');
    expect(tabloMetni(r, 'ikiplan-tablo')).toEqual([
      [EN['sk.train.ikiplan.ortUcret'], '$84,689.25', '$84,120.40'],
      ['BTC', '0.059039', '0.025462'],
      [EN['sk.train.ikiplan.nakit'], '$0.00', '$2,857.14'],
      [EN['sk.train.ikiplan.deger'], '$4,950.12', '$5,001.30'],
      ['FEE · 0.1%', '$5.00', '$2.14'],
      [EN['sk.train.ikiplan.net'], '-$54.88', '+$1.30'],
      [EN['sk.train.ikiplan.enKotuKisa'], '-$80.50', '-$12.40'],
    ]);
    // PICK rozeti oyuncunun plan sütununda (parçalı).
    const sutunlar = dugum(r, 'ikiplan-tablo-secim')[0].children as ReactTestRenderer.ReactTestInstance[];
    expect(sutunlar.map(c => c.findAll(n => (n.type as unknown) === 'Text').map(n => n.props.children))).toEqual([[], [], [EN['sk.train.ikiplan.secimin']]]);
    expect(metin(r)).toContain(EN['sk.train.ikiplan.secimin']);
    expect(yazi(r, 'p06-fark')).toBe('+$56.18');
    const kosuGrafigi = mockGrafik.p.at(-1) as { sembol: string; aralik: string; seri: string; mumSayisi: number; baslangicMs: number; cizgiler: Array<{ id: string; fiyat: number; stil: string }>; noktalar: unknown[] };
    expect([kosuGrafigi.sembol, kosuGrafigi.aralik, kosuGrafigi.seri, kosuGrafigi.mumSayisi, kosuGrafigi.baslangicMs]).toEqual(['BTC', '1h', 'cizgi', 500, SIMDI - 2 * 86_400_000]);
    expect(kosuGrafigi.cizgiler.map(c => [c.id, c.fiyat, c.stil])).toEqual([['ikiplan.simdi', 84689.25, 'duz'], ['ikiplan.parcali', 84120.4, 'kesik']]);
    expect(kosuGrafigi.noktalar).toHaveLength(3);
    expect(metin(r)).toContain(EN['sk.train.ikiplan.bekleyenCumle']);
    expect(metin(r)).toContain(EN['sk.train.ikiplan.birak']);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('koşan sefer: okuma hatası ya da sunucu canlı fiyat yok → DEĞER · NET · LIVE · fark «—»; dolumlar kalır', async () => {
    for (const o of [{ okumaHatasi: { tur: 'ulasilamadi' } as TrainHatasi }, { tur: turOf({ gorunurDurum: kosu({ canli: null, fark: null }) }) }]) {
      const { r } = await kur({ tur: turOf(), ...o });
      const t = tabloMetni(r, 'ikiplan-tablo');
      expect([t[3], t[5], t[0]]).toEqual([[EN['sk.train.ikiplan.deger'], '—', '—'], [EN['sk.train.ikiplan.net'], '—', '—'], [EN['sk.train.ikiplan.ortUcret'], '$84,689.25', '$84,120.40']]);
      expect([yazi(r, 'p06-canli'), yazi(r, 'p06-fark')]).toEqual(['—', '—']);
      await act(async () => { r.unmount(); });
    }
  });
  olcumlu(serverVar, 'Server')('LEAVE CAMPAIGN: ilk dokunuş TAP AGAIN, ikincisi POST {eylem:birak}; 3 sn geçerse sıfırlanır', async () => {
    const { r, kararlar } = await kur({ tur: turOf() });
    await bas(r, 'p06-birak');
    expect(kararlar).toHaveLength(0);
    expect(metin(r)).toContain(EN['sk.train.ikiplan.tekrarBas']);
    await act(async () => { jest.advanceTimersByTime(IKI_DOKUNUS_SURESI_SN * 1000 + 1); });
    expect(metin(r)).not.toContain(EN['sk.train.ikiplan.tekrarBas']);
    await bas(r, 'p06-birak');
    await bas(r, 'p06-birak');
    expect(kararlar).toEqual([['t1', { eylem: 'birak' }]]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('sayaç sıfırda: parça bekleniyor → WAITING FOR PRICE; bitişte tur kapanmadı → ENDING…', async () => {
    const a = await kur({ tur: turOf({ gorunurDurum: kosu({ siradakiParcaMs: SIMDI - 1 }) }) });
    expect(yazi(a.r, 'p06-sayac')).toBe(EN['sk.train.ikiplan.fiyatBekleniyor']);
    await act(async () => { a.r.unmount(); });
    const b = await kur({ tur: turOf({ gorunurDurum: kosu({ siradakiParcaMs: null, planBitisMs: SIMDI - 1 }) }) });
    expect(yazi(b.r, 'p06-sayac')).toBe(EN['sk.train.ikiplan.kapaniyor']);
    expect(metin(b.r)).toContain(EN['sk.train.ikiplan.bitiseKalan']);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('TR: kurulum ve koşan sefer iOS baytıyla', async () => {
    dilde('tr');
    const a = await kur({});
    expect(metin(a.r)).toContain(TR['sk.train.yayma.kur']);
    expect(yazi(a.r, 'p06-kilit')).toBe(TR['sk.train.yayma.secimYok']);
    await onizlemeGelsin();
    expect(metin(a.r)).toContain("BAŞLAT'ta $4.995,00");
    expect(metin(a.r)).toContain('şimdi, sonra her 1 GÜN');
    await act(async () => { a.r.unmount(); });
    const b = await kur({ tur: turOf() });
    expect(yazi(b.r, 'p06-kosu-basligi')).toBe('BTC · $5.000,00 · 7 × 1GÜN');
    expect(metin(b.r)).toContain('PARÇA 3 / 7');
    expect(tabloMetni(b.r, 'ikiplan-tablo')[4]).toEqual(['ÜCRET · %0,1', '$5,00', '$2,14']);
    expect(yazi(b.r, 'p06-fark')).toBe('+$56,18');
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('P14 sabitleri P06 kurulumunu açmaz: okunur → P14 görünümü (R-14), okunmaz → dürüst iskelet', async () => {
    const p14 = sunucuDersi('P14');
    const { r } = await kur({ ders: { id: 'P14', kalip: 'zamana-yayma', sabitler: p14.sabitler, sonucCumleleri: {} } as unknown as DersDetay });
    expect(say(r, 'p14-kurulum')).toBe(1);
    expect(say(r, 'p06-kurulum')).toBe(0);
    await act(async () => { r.unmount(); });
    const bozuk = { ...p14.sabitler, ADIMLAR: { deger: '7,x' } } as unknown as DersDetay['sabitler'];
    const b = await kur({ ders: { id: 'P14', kalip: 'zamana-yayma', sabitler: bozuk, sonucCumleleri: {} } as unknown as DersDetay });
    expect(say(b.r, 'train-kalip-iskelet')).toBe(1);
    expect(say(b.r, 'p06-kurulum')).toBe(0);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('karne bölümü: iOS BTC vakası çizilir (tablo · çizgi · tam satır · YOUR PICK · not şablonla)', async () => {
    const { GIRDI } = iosTablosu();
    const karne = { ...GIRDI.karne[0].karne, not: [{ anahtar: 'notSablon', degerler: {} }] } as HamNesne;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      r = ReactTestRenderer.create(
        <P06Karnesi
          ders={{ id: 'P06', kalip: 'zamana-yayma', sonucCumleleri: { notSablon: 'Two plans, one market.' }, sabitler: { FEE: { deger: 0.001 } } as unknown as DersDetay['sabitler'] }}
          sefer={seferOf({ durum: 'BITTI' })}
          karne={karne}
        />,
      );
    });
    expect(yazi(r, 'p06-karne-onde')).toBe('SPREAD');
    expect(yazi(r, 'p06-karne-fark')).toBe('+$107.83');
    expect(tabloMetni(r, 'p06-karne-tablo')).toHaveLength(12);
    expect(tabloMetni(r, 'p06-karne-tablo')[4]).toEqual(['FEE · 0.1%', '-$5.00', '-$5.04']);
    expect(say(r, 'p06-karne-tablo-cizgi')).toBe(1);
    expect(say(r, 'p06-karne-tablo-tam')).toBe(1);
    expect(say(r, 'p06-karne-tablo-secim')).toBe(0);
    expect(metin(r)).toContain('$62,100 – $66,841 · 7.63%');
    expect(metin(r)).toContain('Two plans, one market.');
    await act(async () => { r.unmount(); });
    // Plan yoksa bölüm çizilmez.
    await act(async () => { r = ReactTestRenderer.create(<P06Karnesi ders={{ id: 'P06', kalip: 'zamana-yayma', sonucCumleleri: {} }} sefer={seferOf()} karne={{}} />); });
    expect(r.toJSON()).toBeNull();
    await act(async () => { r.unmount(); });
  });
});

// ── Z5 · doktrin ───────────────────────────────────────────────────────────

describe('Z5 doktrin', () => {
  it('P06 dosyalarında istek yolu, yüzde çarpanı, toUpperCase, literal renk yok', () => {
    for (const f of ['kalip/zamanaYayma/P06.tsx', 'kalip/zamanaYayma/sunum.ts', 'kalip/zamanaYayma/IkiPlanTablosu.tsx', 'kalip/zamanaYayma/kip.ts', 'kalip/zamanaYayma/index.tsx']) {
      const src = fs.readFileSync(path.join(D, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|toUpperCase|#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(src)]).toEqual([f, false]);
    }
  });
});

// ── Z6 · kayıt satırları ──────────────────────────────────────────────────────

describe('Z6 kayıt satırları', () => {
  olcumlu(serverVar, 'Server')('zamana-yayma kayıtlı; START yalnız P06 kipinde (P14 kapalı); P06 karne bölümü bağlı', async () => {
    expect(KALIP_KAYDI['zamana-yayma']).toBe(KalipZamanaYayma);
    expect(KALIP_KAYDI['zamana-yayma']).not.toBe(KalipIskeleti);
    expect(oynanirMi('zamana-yayma')).toBe(true);
    const [p06, p14] = [sunucuDersi('P06'), sunucuDersi('P14')];
    expect([dersOynanirMi({ id: 'P06', kalip: 'zamana-yayma', sabitler: p06.sabitler }), dersOynanirMi({ id: 'P14', kalip: 'zamana-yayma', sabitler: p14.sabitler }), dersOynanirMi({ kalip: 'zamana-yayma', sabitler: {} })])
      .toEqual([true, false, false]);
    const Bolum = KALIP_KARNELERI.P06!;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<Bolum ders={{ id: 'P06', kalip: 'zamana-yayma', sonucCumleleri: {} }} sefer={seferOf({ durum: 'BITTI' })} karne={{}} />); });
    expect(r.toJSON()).toBeNull();
    await act(async () => { r.unmount(); });
  });
});
