/**
 * R-3 · P03 `cagri` (TRAIN-ESLIK dalga 1) — iOS `SKKalipCagri` + `SKP03Parcalari` ikizine ve Server'a çivili.
 *   C1 saf sunum = iOS nöbet fikstürü `sk_p03_parcalari_549_fikstur.json`in kendi tabloları (iOS'tan `git show`), EN+TR:
 *      sekme 24 · izleme 24 · uzaklık 5 · yüzde 2 · sayaç 9 · bekleme 5 · grafik 4 · seviye 5 · işaret 5 · üçlü 7 · kısa 4
 *      + probe'un satır içi tabloları (karar bekleniyor, iki renk, üçlü rolleri). Fikstür satırları üretilmiş okuyucudan geçer.
 *   C2 Server: P03 `cagri`; N · M · CALL_S · ROUND · SYMS sabitleri; `CAGRI_SECIMLERI` = RN tuşlarının kodları.
 *   C3 görünüm: izleme · OFFLINE · karar penceresi (geri sayım, üç tuş, 409 satırı, saat geçmiş ama tuş açık) · puanlanan ·
 *      seçmediklerin · grafik katmanları · TR baytı · başka `cagri` dersi iskelet · karne bölümü.
 *   C4 doktrin: P03 dosyalarında istek yolu, `* 100` / `/ 100`, `toUpperCase` yok.
 */
import React from 'react';
// X218: süre sınırlı alt süreç (120 sn + SIGKILL; girdisizde stdin kapalı).
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'adres_yok', isConnected: false, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));
const mockGrafik: { p: Record<string, unknown> | null } = { p: null };
jest.mock('../grafik/TrainGrafigi', () => ({
  TrainGrafigi: (p: Record<string, unknown>) => { mockGrafik.p = p; return null; },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../kalip/P03Parcalar';
import { kisaAd } from '../defter/sunum';
import { BEKLE, GEC, GIR, KalipCagri, beklemeBasiMs, kararBekleyen, p03Katmanlari, puanlanan, sayilan } from '../kalip/KalipCagri';
import { izlemeOku, gorunurOku } from '../tipler/cagri';
import { KALIP_KAYDI, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi, oynanirMi } from '../bicim';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import type { TrainHatasi } from '../servis';
import type { DersDetay, Sefer, Tur } from '../tipler';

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

type Ham = Record<string, unknown>;
type Fikstur = {
  izleme: Record<string, Ham[] | null>;
  turlar: Record<string, Array<{ sembol: string; yon: number | null; secim: string | null }>>;
  karneler: Record<string, Ham>;
  sekme: Array<{ senaryo: string; sembol: string; dil: 'en' | 'tr'; beklenen: string; rol: string }>;
  izlemeBeklenen: Array<{ senaryo: string; sembol: string; dil: 'en' | 'tr'; beklenen: string; rol: string }>;
  uzaklik: Array<{ yuzde: number; fiyat: number; referans: number; disarida: boolean; en: string; tr: string }>;
  uzaklikYuzde: Array<{ yuzde: number; en: string; tr: string }>;
  sayac: Array<{ kalan: number | null; cagri: number | null; oran: number | null }>;
  bekleme: Array<{ bitisler: number[]; acildi: number | null; simdi: number; bas: number | null; metin: string | null }>;
  grafik: Array<{ cagri: string | null; secili: string | null; puan: string | null; beklenen: string | null }>;
  seviye: Array<{ seviye: number | null; ust: number | null; alt: number | null; ayri: boolean }>;
  isaret: Array<{ ms: number | null; yon: number | null; zaman: number | null; yukari: boolean | null }>;
  uclu: Array<{ karne: string | null; seferAcik?: boolean; cumleVar?: boolean; beklenen: string[] }>;
  kisa: Array<[string, string]>;
};
const FIKSTUR_YOLU = 'tools/numbers/sk_p03_parcalari_549_fikstur.json';
const fikstur = (): Fikstur => JSON.parse(git(IOS, FIKSTUR_YOLU)!) as Fikstur;
const satirOf = (r: Ham): S.P03Satir => S.satir(izlemeOku(r)!);

const kanonSekme = (k: S.Sekme): string => (k.tur === 'uzaklik' ? `uzaklik|${k.metin}` : k.tur === 'puan' ? `puan|${k.sayac}` : `${k.tur}|${k.ok}`);
const kanonIzleme = (i: S.Izleme): string =>
  i.tur === 'izliyor' ? `izliyor|${i.deger}` : i.tur === 'puanlaniyor' ? `puanlaniyor|${i.ok}|${i.secim ?? ''}|${i.sayac}` : `${i.tur}|${i.ok}`;

describe('C1 saf sunum = iOS 549 fikstürü', () => {
  olcumlu(iosVar, 'iOS')(`sekme · izleme · uzaklık · sayaç · bekleme · grafik · seviye · işaret · üçlü · kısa (iOS ${IOS.ref})`, () => {
    const f = fikstur();
    let n = 0;
    const bul = (b: { senaryo: string; sembol: string }) => {
      const r = f.izleme[b.senaryo]!.find(x => x.sembol === b.sembol)!;
      const tur = f.turlar[b.senaryo]?.find(x => x.sembol === b.sembol) ?? null;
      return [satirOf(r), tur] as const;
    };
    for (const b of f.sekme) {
      n++;
      const [s, tur] = bul(b);
      const k = S.sekme(s, tur, b.dil);
      expect([b.senaryo, b.sembol, b.dil, kanonSekme(k), S.sekmeRolu(k)]).toEqual([b.senaryo, b.sembol, b.dil, b.beklenen, b.rol]);
    }
    for (const b of f.izlemeBeklenen) {
      n++;
      const [s, tur] = bul(b);
      const i = S.izleme(s, tur, b.dil);
      const r = S.izlemeRolu(i);
      expect([b.senaryo, b.sembol, b.dil, kanonIzleme(i), `${r.soz}/${r.deger}`]).toEqual([b.senaryo, b.sembol, b.dil, b.beklenen, b.rol]);
    }
    expect(f.izleme.offline).toBeNull();
    for (const u of f.uzaklik) {
      for (const d of ['en', 'tr'] as const) {
        n++;
        expect([u.yuzde, d, S.uzaklik(u.yuzde, u.fiyat, u.referans, d)]).toEqual([u.yuzde, d, { disarida: u.disarida, metin: u[d] }]);
      }
    }
    for (const u of f.uzaklikYuzde) { n++; expect([S.yuzde(u.yuzde, 3, 'en'), S.yuzde(u.yuzde, 3, 'tr')]).toEqual([u.en, u.tr]); }
    for (const c of f.sayac) {
      n++;
      const o = S.sayacOrani(c.kalan, c.cagri);
      if (c.oran === null) expect([c, o]).toEqual([c, null]);
      else expect(Math.abs(o! - c.oran)).toBeLessThan(1e-12);
    }
    for (const b of f.bekleme) {
      n++;
      const bas = S.beklemeBasiMs(b.bitisler, b.acildi);
      expect([b.simdi, bas, S.beklemeMetni(bas, b.simdi)]).toEqual([b.simdi, b.bas, b.metin]);
    }
    const semboller = ['BTC', 'ETH', 'SOL'];
    for (const g of f.grafik) {
      n++;
      const satirlar = semboller.map(s => ({
        sembol: s, ust: 2, alt: 1, fiyat: 1.5, yukariYuzde: 1, yukariFiyat: 1, asagiYuzde: 1, asagiFiyat: 1,
        hal: s === g.puan ? 'puanlaniyor' : 'izliyor', disariYon: null, puanlanan: s === g.puan ? 1 : null, puanMumu: 5, olayMumuMs: null,
      }));
      expect([g, S.grafikSembolu(g.cagri, g.secili, satirlar, semboller)]).toEqual([g, g.beklenen]);
    }
    for (const v of f.seviye) { n++; expect([v, S.seviyeAyri(v.seviye, v.ust, v.alt)]).toEqual([v, v.ayri]); }
    for (const v of f.isaret) {
      n++;
      const r = S.isaret(v.ms, v.yon);
      expect([v, r?.zamanSn ?? null, r?.yukari ?? null]).toEqual([v, v.zaman, v.yukari]);
    }
    for (const u of f.uclu) {
      const k = u.karne ? f.karneler[u.karne] : {};
      const sayi = (a: string) => (typeof k[a] === 'number' ? (k[a] as number) : null);
      for (const d of ['en', 'tr'] as const) {
        n++;
        const r = S.uclu({ kirilim: sayi('kirilim'), tuttu: sayi('tuttu'), geriDondu: sayi('geriDondu'), seferAcik: u.seferAcik ?? false, cumleVar: u.cumleVar ?? false, dil: d });
        expect([u, d, [r.kirilim, r.tuttu, r.geriDondu]]).toEqual([u, d, u.beklenen]);
      }
    }
    for (const [a, b] of f.kisa) { n++; expect(kisaAd(a)).toBe(b); }
    expect(n).toBe(24 + 24 + 10 + 2 + 9 + 5 + 4 + 5 + 5 + 14 + 4);
  });
  it('probe satır içi tabloları: karar bekleniyor · iki renk · üçlü rolleri · sıradaki', () => {
    expect(([[true, null], [true, 'YOK'], [true, 'BEKLE'], [false, null]] as Array<[boolean, string | null]>).map(([b, s]) => S.kararBekliyorMu(b, s)))
      .toEqual([true, false, false, false]);
    expect([S.bekliyorRolu(true), S.bekliyorRolu(false)]).toEqual(['amber', 'soluk']);
    expect(S.UCLU_ROLLERI).toEqual({ kirilim: 'metin', tuttu: 'veri', geriDondu: 'zarar' });
    // Puanlanan mum yoksa «—/m» (uydurma 0 yok; 542 K5'in 0'ı ayrı vaka, fikstürde).
    expect([S.sayac(null, 5, 'en'), S.sayac(0, 5, 'tr'), S.sayac(3, 5, 'en')]).toEqual(['—/5', '0/5', '3/5']);
    expect([S.siradaki(0, 5, 'en'), S.siradaki(4, 5, 'en'), S.siradaki(5, 5, 'en'), S.siradaki(7, 5, 'tr'), S.siradaki(3, null, 'en'), S.siradaki(3, 0, 'en')])
      .toEqual(['1/5', '5/5', '1/5', '3/5', '—', '—']);
  });
  olcumlu(iosVar, 'iOS')('iOS kaynağının kuralları: kısa ad USDT · seviye eşiği 1e-9 · bant .09 son N+1 · oynanır yalnız P03', () => {
    const p = git(IOS, 'CryptoHighway/SK/Train/SKP03Parcalari.swift')!;
    const c = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipCagri.swift')!;
    expect(p).toContain('abs(s - $0) > 1e-9');
    expect(c).toContain('dolguOpakligi: 0.09');
    expect(c).toContain('sonMumSayisi: aralikMumu.map { $0 + 1 }');
    expect(c).toContain('static func oynanirMi(dersId: String) -> Bool { dersId == "P03" }');
    expect(c).toMatch(/static let gir = "GIR"[\s\S]*static let bekle = "BEKLE"[\s\S]*static let gec = "GEC"/);
  });
});

const dersOf = (sabitler: DersDetay['sabitler'], id = 'P03'): DersDetay => ({ id, kalip: 'cagri', sabitler, sonucCumleleri: {} } as unknown as DersDetay);
const sunucuSabitleri = (): DersDetay['sabitler'] =>
  (JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p03.json')!) as { sabitler: DersDetay['sabitler'] }).sabitler;

describe('C2 Server', () => {
  olcumlu(serverVar, 'Server')('P03 cagri; sabitler; CAGRI_SECIMLERI = RN tuşları', () => {
    const d = JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p03.json')!) as { kalip: string; sabitler: Record<string, { deger: unknown }> };
    expect(d.kalip).toBe('cagri');
    for (const a of ['N', 'M', 'CALL_S', 'ROUND', 'SYMS', 'IV']) expect([a, a in d.sabitler]).toEqual([a, true]);
    const k = git(SERVER, 'src/features/sk-train/kalip/cagri.ts')!;
    const m = /export const CAGRI_SECIMLERI = \[([^\]]*)\]/.exec(k)!;
    expect([...m[1].matchAll(/'([A-Z]+)'/g)].map(x => x[1])).toEqual([GIR, BEKLE, GEC]);
  });
  olcumlu(iosVar, 'iOS')('fikstür satırları ve karneler üretilmiş okuyucudan geçer (Server gerçek çıktısı)', () => {
    const f = fikstur();
    for (const [ad, rows] of Object.entries(f.izleme)) for (const r of rows ?? []) expect([ad, r.sembol, izlemeOku(r) !== null]).toEqual([ad, r.sembol, true]);
  });
});

// ── Görünüm ─────────────────────────────────────────────────────────────

const turOf = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'cagri', durum: 'BEKLIYOR', sembol: 'BTCUSDT', aralik: '15m', acilisMumMs: null, kapanisMumMs: null,
  karar: { yon: 1, ust: 64250.5, alt: 63010.25, seviye: 64250.5, ortHacim: 812.34 }, sonuc: null, netP1x: null, ucretP1x: 0, oyuncuKarari: false,
  kararAni: null, kapatan: null, sinyalId: null, olusturuldu: '2026-10-01T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null, ...o,
});
const gd = (o: Ham = {}) => ({ secim: null, sonKararMs: Date.now() + 42_000, puanlanan: 0, puanMumu: 5, dogrulandi: null, turYeri: null, ...o });
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P03', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: null, bitenTur: 0, acildi: '2026-10-01T09:00:00.000Z', bitti: null,
  turlar: [], karne: null, siradakiTur: null, p03Izleme: null, ...o,
});
const kur = async (o: { sefer: Sefer; ders?: DersDetay; kararVer?: (id: string, k: unknown) => Promise<TrainHatasi | null>; okumaHatasi?: TrainHatasi | null }) => {
  const kararlar: Array<[string, unknown]> = [];
  const baglam: KalipBaglami = {
    ders: o.ders ?? dersOf(sunucuSabitleri()), sefer: o.sefer, tur: null, turAc: async () => null,
    kararVer: async (id, k) => { kararlar.push([id, k]); return o.kararVer ? o.kararVer(id, k) : null; },
    okumaHatasi: o.okumaHatasi ?? null, yenidenSor: () => undefined, etkin: true, gorunurDurum: null, sunucuAcar: true,
    onizleme: (async () => ({ hata: { tur: 'bulunamadi' } })) as unknown as KalipBaglami['onizleme'],
  };
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipCagri baglam={baglam} />); });
  return { r, kararlar };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onPressIn === 'function')[0];
  await act(async () => { n.props.onPressIn(); await Promise.resolve(); });
};
const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
const TR = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;
const katmanlar = () => mockGrafik.p as { sembol: string; cizgiler: Array<{ id: string; fiyat: number; stil: string }>; bantlar: Array<{ dolguOpakligi: number; sonMumSayisi: number | null }>; isaretler: Array<{ yukari: boolean }>; hacim: boolean; ortalamaHacim: number | null };

describe('C3 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers(); (i18next as { language: string }).language = 'en'; mockGrafik.p = null; });
  afterEach(() => jest.useRealTimers());
  const hazir = iosVar && serverVar;

  olcumlu(hazir, 'iOS/Server')('izleme: sekmeler · fiyat üçlüsü · bekleme gövdesi · ızgara · karakter satırı · bant + sınırlar', async () => {
    const f = fikstur();
    const { r } = await kur({ sefer: seferOf({ p03Izleme: f.izleme.izliyor as never }) });
    expect(say(r, 'p03-sekmeler')).toBe(1);
    expect(say(r, 'p03-fiyat-uclusu')).toBe(1);
    expect(say(r, 'p03-bekleme')).toBe(1);
    expect(say(r, 'p03-izle-izliyor')).toBe(3);
    expect(say(r, 'p03-cagri-karti')).toBe(0);
    expect(r.root.findAll(n => n.props.testID === 'p03-siradaki' && typeof n.type === 'string')[0].props.children).toBe('1/5');
    expect(metin(r)).toContain(EN['sk.train.p03.bekleniyor']);
    expect(metin(r)).toContain('Counted so far: 0');
    expect(metin(r)).toContain(EN.PRICE);
    const k = katmanlar();
    expect(k.sembol).toBe('BTC'); // X199: grafik taban sembol (iOS `temizle`)
    expect(k.hacim).toBe(true);
    expect(k.cizgiler.map(c => [c.id, c.stil])).toEqual([['train.ust', 'kesik'], ['train.alt', 'kesik']]);
    expect(k.bantlar.map(b => [b.dolguOpakligi, b.sonMumSayisi])).toEqual([[0.09, 21]]);
    expect(k.isaretler).toEqual([]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('OFFLINE: p03Izleme null → sekme yok, tek satır; grafik yine ilk sembolde', async () => {
    const { r } = await kur({ sefer: seferOf({ p03Izleme: null }) });
    expect(say(r, 'p03-sekmeler')).toBe(0);
    expect(say(r, 'p03-offline')).toBe(1);
    expect(metin(r)).toContain(EN['sk.train.hata.MARKET_OFFLINE']);
    expect(katmanlar().sembol).toBe('BTC'); // X199
    expect(katmanlar().bantlar).toEqual([]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('okuma hatası: bekleme gövdesi yok, «izleniyor» denmez; semboller satırı', async () => {
    const { r } = await kur({ sefer: seferOf(), okumaHatasi: { tur: 'ulasilamadi' } });
    expect(say(r, 'p03-bekleme')).toBe(0);
    expect(metin(r)).not.toContain(EN['sk.train.p03.izliyor']);
    expect(metin(r)).toContain('BTCUSDT · ETHUSDT · SOLUSDT · 15M');
    await act(async () => { r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('karar penceresi: amber kart · geri sayım · çubuk · üç tuş → POST secim; olay ▲ ve LVL yok (seviye = tepe)', async () => {
    const f = fikstur();
    const t0 = turOf({ gorunurDurum: gd() as never });
    const { r, kararlar } = await kur({ sefer: seferOf({ turlar: [t0], p03Izleme: f.izleme.kirilimPuan as never }) });
    expect(say(r, 'p03-cagri-karti')).toBe(1);
    expect(r.root.findAll(n => n.props.testID === 'p03-geri-sayim' && typeof n.type === 'string')[0].props.children).toBe('0:42');
    expect(r.root.findByProps({ testID: 'p03-sayac' }).props.oran).toBeCloseTo(42 / 60, 6);
    expect(metin(r)).toContain(EN['sk.train.p02.kesme']);
    expect(metin(r)).toContain(EN['sk.train.p02.kural.seviye']);
    expect(metin(r)).toContain('AVG VOLUME · 20 CANDLES');
    expect(r.root.findAll(n => n.props.testID === 'p03-rozet-karar').length).toBeGreaterThan(0);
    const k = katmanlar();
    expect(k.cizgiler.map(c => c.id)).toEqual(['train.ust', 'train.alt']);
    expect(k.isaretler.map(i => i.yukari)).toEqual([true]);
    expect(k.ortalamaHacim).toBe(812.34);
    await bas(r, 'p03-gir');
    await bas(r, 'p03-bekle');
    await bas(r, 'p03-gec');
    expect(kararlar).toEqual([['t1', { secim: 'GIR' }], ['t1', { secim: 'BEKLE' }], ['t1', { secim: 'GEC' }]]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('saat geçmiş: 0:00, tuşlar AÇIK (yerel saat kilitlemez); 409 → tuşların yerine tek satır', async () => {
    const t0 = turOf({ gorunurDurum: gd({ sonKararMs: Date.now() - 5_000 }) as never });
    const { r } = await kur({ sefer: seferOf({ turlar: [t0] }), kararVer: async () => ({ tur: 'pencereKapali' }) });
    expect(r.root.findAll(n => n.props.testID === 'p03-geri-sayim' && typeof n.type === 'string')[0].props.children).toBe('0:00');
    expect(r.root.findAll(n => n.props.testID === 'p03-gir' && typeof n.props.onPressIn === 'function')[0].props.disabled).toBe(false);
    await bas(r, 'p03-gir');
    expect(say(r, 'p03-gir')).toBe(0);
    expect(say(r, 'p03-pencere-kapali')).toBe(1);
    expect(metin(r)).toContain(EN['sk.train.hata.WINDOW_CLOSED']);
    expect(say(r, 'p03-hata')).toBe(0);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('400 reddi kırmızı satır, tuşlar yerinde', async () => {
    const t0 = turOf({ gorunurDurum: gd() as never });
    const { r } = await kur({ sefer: seferOf({ turlar: [t0] }), kararVer: async () => ({ tur: 'istekReddi' }) as TrainHatasi });
    await bas(r, 'p03-bekle');
    expect(say(r, 'p03-hata')).toBe(1);
    expect(say(r, 'p03-gir')).toBe(1);
    await act(async () => { r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('puanlanan: seçim · giriş · şart · n/5; LVL ayrıysa amber noktalı; giriş çizgisi; OPEN rozeti', async () => {
    const f = fikstur();
    const t0 = turOf({
      durum: 'ACIK', karar: { yon: 1, ust: 64300, alt: 63010.25, seviye: 64250.5, ortHacim: 812.34 },
      gorunurDurum: gd({ secim: 'GIR', puanlanan: 3, dogrulandi: true, turYeri: { turNo: 1, yer: 2 } }) as never,
      dolumlar: [{ zaman: 'x', fiyat: '64280.10', adet: '0.01555', yon: 'BUY', ucretP1x: 1000, kaynak: 'CANLI' }],
    });
    // Aralık p03Izleme'den (fikstürde tepe = seviye → LVL ayrı değil); izleme yokken turun `karar`ından (tepe 64300 → LVL ayrı).
    const { r: r0 } = await kur({ sefer: seferOf({ turlar: [t0], p03Izleme: f.izleme.izliyor as never }) });
    expect(katmanlar().cizgiler.map(c => c.id)).toEqual(['train.ust', 'train.alt', 'train.entry']);
    await act(async () => { r0.unmount(); });
    const { r } = await kur({ sefer: seferOf({ turlar: [t0], p03Izleme: null }) });
    expect(say(r, 'p03-cagri-karti')).toBe(0);
    expect(say(r, 'p03-puan-karti')).toBe(1);
    const m = metin(r);
    expect(m).toContain('ENTER NOW');
    expect(m).toContain(EN['sk.train.p03.sart.evet']);
    expect(m).toContain('SCORING · 3/5 CANDLES');
    expect(m).toContain('Counted so far: 1');
    expect(say(r, 'p03-rozet-acik')).toBeGreaterThan(0);
    expect(katmanlar().cizgiler.map(c => [c.id, c.stil])).toEqual([['train.ust', 'kesik'], ['train.alt', 'kesik'], ['train.seviye', 'noktali'], ['train.entry', 'duz']]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('seçmediklerin: biten çağrı satırı (sunucunun karşı olgu neti), en yeni üstte', async () => {
    const a = turOf({ id: 'a', sira: 1, durum: 'KAPANDI', sonuc: { tuttu: true, secim: 'GEC', karsiOlgu: { netP1x: 260 } } });
    const b = turOf({ id: 'b', sira: 2, durum: 'KAPANDI', sonuc: { tuttu: false, secim: 'GIR', karsiOlgu: { netP1x: -583 } } });
    const { r } = await kur({ sefer: seferOf({ turlar: [a, b] }) });
    expect(say(r, 'p03-almadigin-satiri')).toBe(2);
    const m = metin(r);
    expect(m.indexOf('FELL BACK')).toBeLessThan(m.indexOf('HELD'));
    expect(m).toContain('BTCUSDT · PASS');
    await act(async () => { r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('TR: iOS baytı', async () => {
    (i18next as { language: string }).language = 'tr';
    const f = fikstur();
    const { r } = await kur({ sefer: seferOf({ p03Izleme: f.izleme.izliyor as never }) });
    const m = metin(r);
    for (const k of ['sk.train.p03.bekleniyor', 'sk.train.p03.uste', 'sk.train.p03.alta', 'PRICE', 'sk.train.p03.aralikTepe', 'sk.train.p03.izle.izliyor']) expect([k, m.includes(TR[k])]).toEqual([k, true]);
    expect(m).toContain('↑%0,55 ↓%1,39');
    await act(async () => { r.unmount(); });
  });
  it('cagri kalıbıyla gelen başka ders dürüst iskelet', async () => {
    const { r } = await kur({ sefer: seferOf(), ders: dersOf({}, 'P16') });
    expect(say(r, 'train-kalip-iskelet')).toBe(1);
    expect(say(r, 'kalip-p03')).toBe(0);
  });
  it('aralık: karar bekleyen çağrıda kırılım anının karar\'ı (izleme güncel aralığından önce); yoksa izleme; o da yoksa süren tur', () => {
    const renk = (r: string) => r;
    const satir = { sembol: 'BTCUSDT', ust: 64250.5, alt: 63010.25, fiyat: 64300, yukariYuzde: 0, yukariFiyat: 0, asagiYuzde: 0, asagiFiyat: 0, hal: 'kirilim', disariYon: null, puanlanan: null, puanMumu: 5, olayMumuMs: null };
    const b = turOf({ karar: { yon: 1, ust: 70000, alt: 69000, seviye: 70000, ortHacim: 1 } });
    const ust = (o: Parameters<typeof p03Katmanlari>[0]) => p03Katmanlari(o).cizgiler.find(c => c.id === 'train.ust')?.fiyat ?? null;
    expect(ust({ sembol: 'BTCUSDT', bekleyen: b, suren: b, satirlar: [satir], aralikMumu: 20, renk })).toBe(70000);
    expect(ust({ sembol: 'BTCUSDT', bekleyen: null, suren: b, satirlar: [satir], aralikMumu: 20, renk })).toBe(64250.5);
    expect(ust({ sembol: 'BTCUSDT', bekleyen: null, suren: b, satirlar: null, aralikMumu: 20, renk })).toBe(70000);
    expect(ust({ sembol: 'ETHUSDT', bekleyen: b, suren: null, satirlar: [satir], aralikMumu: 20, renk })).toBeNull();
  });
  it('tur seçicileri: karar bekleyen · puanlanan · sayılan · bekleme başı', () => {
    const k = turOf({ id: 'k', gorunurDurum: gd() as never });
    const p = turOf({ id: 'p', durum: 'BEKLIYOR', gorunurDurum: gd({ secim: 'BEKLE', turYeri: { turNo: 1, yer: 1 } }) as never, kararAni: '2026-10-01T09:30:00.000Z' });
    expect(gorunurOku(k.gorunurDurum)).not.toBeNull();
    expect([kararBekleyen([p, k])?.id, puanlanan([p, k])?.id, sayilan([p, k])]).toEqual(['k', 'p', 1]);
    expect(beklemeBasiMs({ turlar: [p, k], acildi: '2026-10-01T09:00:00.000Z' }, 'k')).toBe(Date.parse('2026-10-01T09:30:00.000Z'));
    expect(beklemeBasiMs({ turlar: [], acildi: 'bozuk' }, null)).toBeNull();
  });
  olcumlu(iosVar, 'iOS')('karne bölümü: üçlü 5/2/3, tablo, ücret, brüt → net, seçmediklerin; sefer sürerken cümlesiz «—»', () => {
    const f = fikstur();
    const ciz = (durum: Sefer['durum'], karne: Ham) => {
      let r!: ReactTestRenderer.ReactTestRenderer;
      act(() => { r = ReactTestRenderer.create(<S.P03Karnesi ders={{ id: 'P03', kalip: 'cagri', sonucCumleleri: {} }} sefer={seferOf({ durum })} karne={karne as never} />); });
      return r;
    };
    const r = ciz('BITTI', f.karneler.bes);
    const m = metin(r);
    expect(m).toContain(EN['sk.train.p03.defter']);
    expect(m).toContain(EN['sk.train.p03.brutNet']);
    expect(m).toContain('+$0.17 → -$5.83');
    expect(m).toContain('+$2.60 (1)');
    expect(m).toContain('FEE · $6.00');
    const deger = (rr: ReactTestRenderer.ReactTestRenderer) => rr.root.findAll(n => n.props.rol === 'buyukDeger' && typeof n.type !== 'string').map(n => n.props.children);
    expect(deger(r)).toEqual(['5', '2', '3']);
    expect(deger(ciz('ACIK', f.karneler.bes))).toEqual(['—', '—', '—']);
    expect(deger(ciz('BITTI', f.karneler.bos))).toEqual(['—', '—', '—']);
    // İşlem yoksa (yalnız GEÇ/BEKLE) BRÜT → NET «—», ücret «—» (sunucunun 0'ı işlem gibi yazılmaz).
    const islemsiz = metin(ciz('BITTI', { kirilim: 1, tuttu: 1, geriDondu: 0, brutP1x: 0, ucretP1x: 0, netP1x: 0, secimler: { GEC: { n: 1, tuttu: 1, geriDondu: 0, islem: 0 } } }));
    expect(islemsiz).not.toContain('→ $0.00');
    expect(islemsiz).toContain('FEE · —');
  });
});

describe('C4 doktrin', () => {
  it('P03 dosyalarında istek yolu, yüzde çarpanı, toUpperCase yok', () => {
    for (const f of ['kalip/KalipCagri.tsx', 'kalip/P03Parcalar.tsx']) {
      const src = fs.readFileSync(path.join(D, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|toUpperCase/.test(src)]).toEqual([f, false]);
    }
  });
});

describe('C5 kayıt satırları', () => {
  it('cagri kayıtlı; ders düzeyinde yalnız P03 oynanır; P03 karne bölümü bağlı', () => {
    expect(KALIP_KAYDI.cagri).toBe(KalipCagri);
    expect(KALIP_KAYDI.cagri).not.toBe(KalipIskeleti);
    expect(oynanirMi('cagri')).toBe(true);
    expect([dersOynanirMi({ id: 'P03', kalip: 'cagri', sabitler: {} }), dersOynanirMi({ id: 'P16', kalip: 'cagri', sabitler: {} }), dersOynanirMi({ kalip: 'cagri', sabitler: {} })])
      .toEqual([true, false, false]);
    const Bolum = KALIP_KARNELERI.P03!;
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<Bolum ders={{ id: 'P03', kalip: 'cagri', sonucCumleleri: {} }} sefer={seferOf({ durum: 'BITTI' })} karne={{}} />); });
    expect(say(r, 'p03-karne')).toBe(1);
    expect(metin(r)).not.toMatch(/\$\d/);
  });
});
