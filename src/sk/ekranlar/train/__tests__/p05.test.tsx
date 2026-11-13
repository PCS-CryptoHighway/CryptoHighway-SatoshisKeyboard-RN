/**
 * R-2 · RN P05 (`tp-sl-tur` P05 kipi) — iOS `SKKalipTpSlTur` P05 dalı + `SKP05Parcalari` eşi.
 *   Q1 saf sunum = iOS nöbetinin KENDİ tablosu (`tools/numbers/sk_p05_sunum_546_guard.py` GIRDI → BEKLENEN, Python koşulur):
 *      eşik · ölçer · rozet · tuş · canlı iz · statik iz · tekrar isteği · tekrar mumu · çizgiler · çıkış · konum · not (66 vaka)
 *   Q2 Server: P05 dersinin sabitleri P05 kipini seçer · karar gövdesi `{secim: gir | birak}` (Server şeması) · her P05 vektör
 *      kaydı statik izini, tekrar çizgilerini ve çıkış mumuna ulaşan tekrar isteğini verir
 *   Q3 çizilen hâller EN + TR (Server biçimli cevaplardan): bekleme ölçerleri üretilmiş okuyucudan (null → OFFLINE) · işaret
 *      penceresi (ENTRY LIMIT · SIGNAL CLOSE · ATR · şimdi girersen · OPEN SHORT / SKIP; kilitli → tuş yok) · grafik çizgileri ve
 *      dikeyleri · tekrar yükü (klines startTime, 503 → «henüz mum yok») · karne
 *   Q4 doktrin: kip adla seçilmez · literal renk yok · tek grafik örneği · tekrar klines'ı piyasa servisinden
 */
import React from 'react';
import fs from 'fs';
import path from 'path';
// X218: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import TestRenderer, { act } from 'react-test-renderer';
import { kardesKaynak, kosullu } from '../../../../../tools/jest/kardesDepo';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
const mockI18n: { language: string } = require('i18next');

import {
  ESIK_ISARETI, P05Karnesi, P05Olcerleri, canliIz, cevrimdisi, cikisRolu, faz, izEtiketMetni, izRolu, kilitliTusMetni, mumKonumu,
  olcerler, p05KarneSatirlari, replayCizgileri, replayIstegi, replayMumu, replayNotu, rozet, rozetMetni, rozetRolu, statikIz,
  tekrarYukle, tus, type Iz, type OlcerGirdisi, type Rozet,
} from '../kalip/tpSlTur/P05Parcalar';
import { BIRAK, GIR, IsaretPenceresi, KalipP05, olcerGirdileri, olcerSembolleri, p05Cizgileri, p05Dikeyleri, sonKapananP05, turFazi } from '../kalip/tpSlTur/P05';
import { kipSec } from '../kalip/tpSlTur/kip';
import { gorunurOku } from '../tipler/tp-sl-tur';
import type { Sefer, Tur } from '../tipler';

const IOS = kardesKaynak('IOS');
const SERVER = kardesKaynak('Server');
const git = (k: { kok: string; ref: string }, yol: string): string | null => {
  const r = spawnSync('git', ['-C', k.kok, 'show', `${k.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const iosVar = git(IOS, 'tools/numbers/sk_p05_sunum_546_guard.py') !== null;
const serverVar = git(SERVER, 'tests/sk/train/vektorler/p05.json') !== null;
const dilSec = (d: 'en' | 'tr') => { mockI18n.language = d; };
afterAll(() => dilSec('en'));
const r4 = (x: number) => Math.round(x * 10_000) / 10_000;
const j = (x: number | null) => (x === null ? null : r4(x));
const n = (v: unknown) => (typeof v === 'number' ? v : null);
const KOK = path.resolve(__dirname, '..');
const oku = (p: string) => fs.readFileSync(path.join(KOK, p), 'utf8');

// ── Q1 ─────────────────────────────────────────────────────────────────────
type Sozluk = Record<string, unknown>;
const nobetTablosu = (): { g: Record<string, unknown[]>; b: Record<string, unknown> } => {
  const src = git(IOS, 'tools/numbers/sk_p05_sunum_546_guard.py') ?? '';
  const iv = /\nIV = ([\d_.]+)\n/.exec(src)?.[1];
  const m = /\nGIRDI = \{[\s\S]*?\nBEKLENEN = \{[\s\S]*?\n\}\n/.exec(src);
  if (!iv || !m) throw new Error('sk_p05_sunum_546_guard.py: IV / GIRDI … BEKLENEN bloğu yok');
  const r = spawnSync('python3', ['-I', '-c', `import json\nIV = ${iv}\n${m[0]}\nprint(json.dumps({"g": GIRDI, "b": BEKLENEN}))`], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`python: ${r.stderr}`);
  return JSON.parse(r.stdout);
};
const rozetSatiri = (b: Rozet) => (b.tur === 'hareket' ? ['hareket', b.long, b.sembol, rozetRolu(b)] : [b.tur, rozetRolu(b)]);
const izSatiri = (z: Iz | null) =>
  z && { dolgu: j(z.dolgu), isaretler: z.isaretler.map(i => [i.tur, r4(i.konum), i.etiket.tur === 'yok' ? 'yok' : [i.etiket.tur, r4(i.etiket.deger)], izRolu(i.tur)]) };

describe('Q1 saf sunum = iOS 546 nöbet tablosu', () => {
  kosullu(iosVar, 'IOS')(`her vaka (iOS ${IOS.ref})`, () => {
    const { g, b } = nobetTablosu();
    const al: Record<string, unknown> = {};
    al.esik = r4(ESIK_ISARETI);
    al.olcer = (g.olcer as Sozluk[]).map(v =>
      olcerler(v.semboller as string[], (v.satirlar as Array<[string, number, number, boolean, boolean]> | null)?.map(([sembol, hareketAtr, oran, esikteMi, ust]) => ({ sembol, hareketAtr, oran, esikteMi, ust })) ?? null)
        .map(o => [o.sembol, j(o.dolgu), o.rol, j(o.hareketAtr), o.ust]));
    al.rozet = (g.rozet as Sozluk[]).map(v => {
      const f = faz(v.faz as string | null);
      return rozetSatiri(rozet(v.acik as boolean, f, cevrimdisi(f, v.olcer as boolean, v.canli as boolean), v.long as boolean, v.sembol as string));
    });
    al.tus = (g.tus as Sozluk[]).map(v => {
      const f = faz(v.faz as string | null);
      const k = tus(v.acik as boolean, f, cevrimdisi(f, v.olcer as boolean, v.canli as boolean), n(v.bitisMs));
      return k === null ? null : k.tur === 'bitis' || k.tur === 'geriGosterim' ? [k.tur, k.ms] : [k.tur];
    });
    al.canliIz = (g.canliIz as Sozluk[]).map(v => izSatiri(canliIz({
      long: v.long as boolean, origin: v.origin as number, flagP: v.flagP as number, simdi: n(v.simdi), decP: n(v.decP), enIyiP: n(v.enIyiP),
      isaretteAtr: n(v.isaretteAtr), simdiAtr: n(v.simdiAtr),
    })));
    al.statikIz = (g.statikIz as Sozluk[]).map(v => izSatiri(statikIz(n(v.pct), n(v.flagPct))));
    al.replay = (g.replay as number[][]).map(([o, e, iv, s]) => {
      const r = replayIstegi(o, e, iv, s);
      return r && [r.baslangicMs, r.limit];
    });
    al.mumu = (g.mumu as number[][]).map(([a, e]) => replayMumu(a, e));
    al.cizgi = (g.cizgi as Sozluk[]).map(v => replayCizgileri(v.mode as string, v.origin as number, n(v.decP), n(v.tp)).map(c => [c.baslik, r4(c.fiyat), c.rol, c.stil]));
    al.cikis = (g.cikis as Array<[string, number | null]>).map(([mode, net]) => cikisRolu(mode, net));
    al.konum = (g.konum as Sozluk[]).map(v => j(mumKonumu(v.t as number, v.acilislar as number[], v.aralik as number)));
    al.not = (g.not as Array<[boolean, number | null]>).map(([bos, durum]) => replayNotu(bos, durum));
    let vaka = 0;
    for (const [k, istenen] of Object.entries(b)) {
      if (Array.isArray(istenen)) istenen.forEach((w, i) => { vaka++; expect([k, i, (al[k] as unknown[])[i]]).toEqual([k, i, w]); });
      else expect([k, al[k]]).toEqual([k, istenen]);
    }
    expect(vaka).toBe(66);
  });
});

// ── Q2 ─────────────────────────────────────────────────────────────────────
type Kayit = { mode: string; origin: number; originT: number; exitT: number; decP?: number; tp?: number; pct?: number; flagPct?: number };
describe('Q2 Server', () => {
  kosullu(serverVar, 'Server')(`P05 sabitleri P05 kipini seçer; karar gövdesi Server şeması (Server ${SERVER.ref})`, () => {
    const ders = JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p05.json') ?? '{}') as { durum: string; sabitler: Record<string, { deger: unknown; kaynakIzi: string }> };
    expect(ders.durum).toBe('yayinda');
    expect(kipSec(ders.sabitler)?.tur).toBe('p05');
    const kalip = git(SERVER, 'src/features/sk-train/kalip/tp-sl-tur.ts') ?? '';
    const sema = /P05OyuncuKarariSemasi = z\.object\(\{ secim: z\.enum\(\[([^\]]+)\]\) \}\)\.strict\(\)/.exec(kalip)?.[1];
    expect(sema?.split(',').map(x => x.trim().replace(/'/g, ''))).toEqual([GIR, BIRAK]);
    expect(oku('kalip/tpSlTur/P05.tsx')).toMatch(/baglam\.kararVer\(x\.id, \{ secim \}\)/);
    // ölçer sembolleri dersin SYMS sırası
    expect(olcerSembolleri(ders.sabitler, null)).toEqual(['BTC', 'ETH', 'SOL']);
  });
  kosullu(serverVar, 'Server')('her P05 vektör kaydı: statik iz, tekrar çizgileri, çıkışa ulaşan tekrar isteği', () => {
    const v = JSON.parse(git(SERVER, 'tests/sk/train/vektorler/p05.json') ?? '{}') as { vakalar: Array<{ ad: string; beklenen: { kayit: Kayit } }> };
    expect(v.vakalar.length).toBeGreaterThanOrEqual(7);
    const IVMS = 900_000;
    for (const x of v.vakalar) {
      const k = x.beklenen.kayit;
      const st = statikIz(k.pct ?? null, k.flagPct ?? null);
      if (k.pct === undefined || k.pct === null) expect([x.ad, st]).toEqual([x.ad, null]);
      else {
        expect([x.ad, st!.isaretler.map(i => i.tur)]).toEqual([x.ad, k.flagPct == null ? ['bas', 'sen', 'zirve'] : ['bas', 'isaret', 'sen', 'zirve']]);
        expect(st!.dolgu).toBeCloseTo(Math.min(100, Math.max(0, k.pct)) / 100, 12);
      }
      const c = replayCizgileri(k.mode, k.origin, k.decP ?? null, k.tp ?? null).map(l => l.baslik);
      expect([x.ad, c]).toEqual([x.ad, k.mode === 'enter' ? ['bas', 'giris', 'tp'] : k.mode === 'pass' ? ['bas', 'birak'] : ['bas']]);
      const r = replayIstegi(k.originT, k.exitT, IVMS, k.exitT + 3_600_000)!;
      expect(r.baslangicMs + r.limit * IVMS).toBeGreaterThan(k.exitT);
      expect(r.baslangicMs).toBeLessThanOrEqual(k.originT - 3 * IVMS);
    }
  });
});

// ── Q3 ─────────────────────────────────────────────────────────────────────
const metinler = (kok: TestRenderer.ReactTestInstance): string[] =>
  kok.findAll(x => typeof x.props.children === 'string' && (x.type as unknown) === 'Text').map(x => x.props.children as string);
const cizilen: TestRenderer.ReactTestRenderer[] = [];
const ciz = (el: React.ReactElement) => {
  let r: TestRenderer.ReactTestRenderer | undefined;
  act(() => { r = TestRenderer.create(el); });
  cizilen.push(r as TestRenderer.ReactTestRenderer);
  return r as TestRenderer.ReactTestRenderer;
};
afterEach(() => { act(() => { cizilen.splice(0).forEach(r => r.unmount()); }); });

const tur = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'tp-sl-tur', durum: 'BEKLIYOR', sembol: 'BTCUSDT', aralik: '15m', acilisMumMs: null, kapanisMumMs: null,
  karar: {}, sonuc: null, netP1x: null, ucretP1x: 0, oyuncuKarari: false, kararAni: null, kapatan: null, sinyalId: null,
  olusturuldu: '2026-11-13T06:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null, ...o,
});
// Server 528 biçimli işaret (P05 vektörünün ilk kaydından: BTC kısa, işaret 83185.69, karar 83141.34)
const ISARET = { sembol: 'BTCUSDT', dir: -1, atr: 173.66, th: 2.5, origin: 83620.01, originT: 1790641800000, flagT: 1790643600000, flagP: 83185.69 };
const GORUNUR = {
  ders: 'P05', faz: 'isaret', sembol: 'BTCUSDT', yon: 'SHORT', atr: 173.66, giris: null, girisMs: null, tp: null, sl: null, bitisMs: null,
  pencereBitisMs: 1790644500000, baslangic: 83620.01,
  iz: { originT: 1790641800000, origin: 83620.01, flagT: 1790643600000, flagP: 83185.69, decT: null, decP: null, enIyiP: 83183 },
  plan: null,
  canli: { fiyat: 83141.34, zamanMs: 1790643620999, acik: null, simdiGirersen: { delayS: 20.999, delayC: 0, pastATR: 0.256, stopATR: 2.756, chase: false, pct: 56.7, stopIsaretteAtr: 2.5, riskP1x: 776, ucretP1x: 166 }, birakSonrasiAtr: null },
  iv: null, ucretOrani: null, kapatIstegiMs: null, olay: null,
};

describe('Q3 çizilen hâller', () => {
  it('bekleme: ölçerler üretilmiş okuyucudan; null ya da yok → OFFLINE rozeti ve kilitli tuş', () => {
    const satirlar = [
      { sembol: 'BTCUSDT', hareketAtr: 2.1, oran: 0.84, yon: 'LONG', esikteMi: false, ust: false },
      { sembol: 'ETHUSDT', hareketAtr: 3.0, oran: 1.2, yon: 'SHORT', esikteMi: true, ust: true },
      { sembol: 'SOLUSDT', hareketAtr: 0.5, oran: 0.2, yon: 'LONG', esikteMi: false, ust: false },
      { sembol: 'BOZUK' }, // şekle uymayan satır düşer
    ];
    const g = olcerGirdileri({ p05Olcer: satirlar } as Pick<Sefer, 'p05Olcer'>) as OlcerGirdisi[];
    expect(g.map(x => x.sembol)).toEqual(['BTC', 'ETH', 'SOL']);
    const o = olcerler(['BTC', 'ETH', 'SOL'], g);
    expect(o.map(x => x.rol)).toEqual(['veri', 'amber', 'veri']);
    for (const dl of ['en', 'tr'] as const) {
      dilSec(dl);
      const m = metinler(ciz(<P05Olcerleri olcerler={o} aralik="15m" />).root);
      expect(m).toEqual(dl === 'en'
        ? ['MOST MOVING · 15M', 'LAST CLOSE', 'BTC', '2.1x', 'ETH', '3.0x', 'SOL', '0.5x']
        : ['EN HAREKETLİ · 15DK', 'SON KAPANIŞ', 'BTC', '2,1x', 'ETH', '3,0x', 'SOL', '0,5x']);
    }
    dilSec('en');
    for (const s of [{ p05Olcer: null }, {}]) {
      const yok = olcerGirdileri(s as Pick<Sefer, 'p05Olcer'>);
      expect(yok).toBeNull();
      const cd = cevrimdisi(null, yok !== null, false);
      expect(cd).toBe(true);
      expect(rozetMetni(rozet(true, null, cd, true, ''))).toBe('OFFLINE');
      expect(kilitliTusMetni(tus(true, null, cd, null)!)).toBe('OFFLINE · PAUSED');
      expect(olcerler(['BTC'], yok).map(x => [x.dolgu, x.hareketAtr])).toEqual([[null, null]]);
    }
    expect(kilitliTusMetni(tus(true, null, false, null)!)).toBe('WAITING FOR A MOVE');
    expect(kilitliTusMetni({ tur: 'bitis', ms: 1_000_000 + 5_400_000 }, 1_000_000)).toBe('ENDS IN 1:30:00');
  });

  it('işaret penceresi, EN + TR: ENTRY LIMIT · SIGNAL CLOSE · ATR · şimdi girersen · OPEN SHORT / SKIP; kilitli → tuş yok', () => {
    const g = gorunurOku(GORUNUR);
    expect(g).not.toBeNull();
    const x = tur({ karar: { ders: 'P05', isaret: ISARET }, gorunurDurum: GORUNUR });
    expect(turFazi(x, g)).toBe('isaret');
    const kararlar: string[] = [];
    const el = (kilitli: boolean, gor = g) => <IsaretPenceresi tur={x} isaret={ISARET} gorunur={gor} atrN={14} kilitli={kilitli} mesgul={false} long={false} karar={s => kararlar.push(s)} />;
    dilSec('en');
    const en = ciz(el(false));
    const m = metinler(en.root);
    for (const s of ['SHORT', 'BTC', 'ENTRY LIMIT', 'SIGNAL CLOSE', '$83,185.69', 'ENTRY DELAY', '0:20', 'STOP AT FLAG', '2.5x ATR', 'STOP NOW', '2.76x ATR', 'AT RISK NOW', '$7.76', 'FEE · $1.66', '↓ OPEN SHORT', 'SKIP']) expect([s, m.includes(s)]).toEqual([s, true]);
    expect(m.some(s => s.startsWith('ATR'))).toBe(true);
    act(() => { en.root.findByProps({ testID: 'p05-gir' }).props.basildi(); en.root.findByProps({ testID: 'p05-birak' }).props.basildi(); });
    expect(kararlar).toEqual(['gir', 'birak']);
    dilSec('tr');
    const tr = metinler(ciz(el(false)).root);
    for (const s of ['GİRİŞ SINIRI', 'SİNYAL KAPANIŞI', 'GİRİŞ GECİKMESİ', 'İŞARETTE STOP', 'ŞİMDİ STOP', 'ŞİMDİ RİSK', '2,5x ATR', 'ATLA']) expect([s, tr.includes(s)]).toEqual([s, true]);
    dilSec('en');
    const kilit = metinler(ciz(el(true)).root);
    expect(kilit.includes('↓ OPEN SHORT') || kilit.includes('SKIP')).toBe(false);
    const cevrimdisiG = gorunurOku({ ...GORUNUR, canli: null });
    expect(metinler(ciz(el(true, cevrimdisiG)).root)).toEqual(expect.arrayContaining(['OFFLINE · no live price']));
  });

  it('grafik: işarette işaret kapanışı + girince SL; bırakışta yalnız BIRAK; dikeyler işaret amber + karar veri', () => {
    const x = tur({ karar: { ders: 'P05', isaret: ISARET }, gorunurDurum: GORUNUR });
    expect(p05Cizgileri(x, gorunurOku(GORUNUR)).map(c => [c.id, c.fiyat, c.rol, c.stil])).toEqual([
      ['train.flag', 83185.69, 'amber', 'kesik'], ['train.baslangic', 83620.01, 'zarar', 'noktali'],
    ]);
    const birak = gorunurOku({ ...GORUNUR, faz: 'birak', iz: { ...GORUNUR.iz, decT: 1790643620999, decP: 83141.34 } });
    expect(p05Cizgileri(x, birak).map(c => [c.id, c.fiyat, c.rol, c.stil])).toEqual([['train.birak', 83141.34, 'soluk', 'noktali']]);
    const poz = gorunurOku({ ...GORUNUR, faz: 'pozisyon', giris: 83141.34, tp: 82662.67, sl: 83620.01 });
    expect(p05Cizgileri(x, poz).map(c => c.id)).toEqual(['train.entry', 'train.tp', 'train.sl']);
    // eski sunucu: görünür durum yok → işaret fiyatı
    expect(p05Cizgileri(tur({ karar: { isaret: ISARET } }), null).map(c => c.id)).toEqual(['train.flag']);
    expect(p05Cizgileri(null, null)).toEqual([]);
    const d = p05Dikeyleri(birak, 900, r => r);
    expect(d).toEqual([
      { id: 'p05.isaret', zamanSn: 1790643600, aralikSn: 900, renk: 'amber' },
      { id: 'p05.karar', zamanSn: 1790643620.999, aralikSn: 900, renk: 'veri', noktaFiyati: 83141.34 },
    ]);
    expect(p05Dikeyleri(birak, null, r => r)).toEqual([]);
  });

  it('tekrar: son kapanan P05 turu; istek startTime ile; 503 → «henüz mum yok»; çıkış sonrası mum düşer', async () => {
    const kapali = tur({ id: 'k', durum: 'KAPANDI', netP1x: -500, sonuc: { ders: 'P05', mode: 'enter', dir: -1, originT: 1790641800000, exitT: 1790650820999, origin: 83620.01, decP: 83141.34, tp: 82662.67, pct: 56.7, flagPct: 51.5 } });
    expect(sonKapananP05([kapali, tur()])?.id).toBe('k');
    expect(sonKapananP05([tur({ ...kapali, sonuc: { ders: 'P01', originT: 1, exitT: 2 } })])).toBeNull();
    const cagrilar: unknown[][] = [];
    const mum = (openTime: number) => ({ openTime, open: 1, high: 2, low: 0.5, close: 1.5, volume: 0, closeTime: openTime + 899_999 });
    const sahte = (async (...a: unknown[]) => { cagrilar.push(a); return [mum(1790639100000), mum(1790650800000), mum(1790651700000)]; }) as never;
    const s = await tekrarYukle(kapali, '15m', 1790654400000, sahte);
    expect(cagrilar).toEqual([['BTC', '15m', 15, 1790638200000]]);
    expect(s.mumlar.map(m => m.acilisMs)).toEqual([1790639100000, 1790650800000]);
    expect(s.not).toBeNull();
    const reddet = (durum: number | undefined) => (async () => { throw Object.assign(new Error('x'), { tur: 'ulasilamadi', durum }); }) as never;
    expect((await tekrarYukle(kapali, '15m', 1790654400000, reddet(503))).not).toBe('mumYok');
    expect((await tekrarYukle(kapali, '15m', 1790654400000, reddet(429))).not).toBe('sinirli');
    expect((await tekrarYukle(kapali, '15m', 1790654400000, reddet(undefined))).not).toBe('ulasilamadi');
    // kayıt tekrarı kuramıyorsa not YOK (iOS denetim 546 K4)
    expect(await tekrarYukle(tur({ sonuc: { ders: 'P05' } }), '15m', 1, sahte)).toEqual({ mumlar: [], not: null });
    dilSec('tr');
    expect(izEtiketMetni(statikIz(56.7, 51.5)!.isaretler[2])).toBe('SEN %57');
    dilSec('en');
    expect(izEtiketMetni(canliIz({ long: true, origin: 100, flagP: 103, simdi: 104, decP: null, isaretteAtr: 1.5, simdiAtr: 2 })!.isaretler[2])).toBe('NOW 2.0x');
  });

  it('karne (iOS SKP05Karnesi), EN + TR', () => {
    const k = { n: 4, past: 1.32, delay: 167.749, stop: 3.82, brutP1x: -438, ucretP1x: 799, netP1x: -1237, basaBas: { p: 0.2, x: 1.16 }, early: { n: 2, win: 2, R: 0.25, stop: 2.75 }, late: { n: 2, win: 0, R: -0.55, stop: 4.89 } };
    const props = { ders: { id: 'P05', kalip: 'tp-sl-tur' as const }, sefer: {} as Sefer, karne: k };
    dilSec('en');
    const en = metinler(ciz(<P05Karnesi {...props} />).root);
    for (const s of ['Late entry · your numbers', 'ENTRIES', 'AVG PAST FLAG', '1.3x ATR', 'AVG DELAY', '2:47', 'AVG STOP', '3.8x ATR', 'GROSS', '-$4.38', 'FEE · $7.99', 'NET', '-$12.37', 'BREAK-EVEN · AVG', '0.20% · 1.2x ATR', 'NEAR FLAG', 'CHASING', 'GREEN', 'AVG NET R', '0.25R', '-0.55R', 'AVG STOP ATR', '4.9x']) expect([s, en.includes(s)]).toEqual([s, true]);
    dilSec('tr');
    const tr = metinler(ciz(<P05Karnesi {...props} />).root);
    for (const s of ['Geç giriş · senin sayıların', 'ORT. İŞARET ÖTESİ', 'YAKIN', 'KOVALAMA', '0,25R', '%0,20 · 1,2x ATR']) expect([s, tr.includes(s)]).toEqual([s, true]);
    dilSec('en');
    // giriş yoksa sayılar «—» (pilot)
    expect(p05KarneSatirlari({ n: 0 }).satirlar.map(s => s.deger ?? null)).toEqual(['0', '—', '—', '—', '—', null, '—', '—']);
  });
});

describe('Q3b kip görünümü (bekleme hâli)', () => {
  it('sefer açık, süren tur yok: WAITING + ölçerler + kilitli tuş + karakter satırı + boş tekrar kartı; grafik yok', () => {
    const sabitler = { SYMS: { deger: 'BTCUSDT,ETHUSDT,SOLUSDT', kaynakIzi: '' }, IV: { deger: '15m', kaynakIzi: '' }, NEED: { deger: 3, kaynakIzi: '' }, FLAG_MS: { deger: 900000, kaynakIzi: '' } };
    const sefer = { id: 's5', dersId: 'P05', durum: 'ACIK', baslangicP1x: 1_000_000, bakiyeP1x: 1_000_000, hedefTur: null, bitenTur: 0, acildi: 'x', bitti: null, turlar: [], karne: null, araKarne: null, siradakiTur: null, p05Olcer: null } as unknown as Sefer;
    const baglam = {
      ders: { id: 'P05', kalip: 'tp-sl-tur', sabitler }, sefer, tur: null, turAc: async () => null, kararVer: async () => null,
      okumaHatasi: null, yenidenSor: () => {}, etkin: true, onizleme: async () => ({ hata: { tur: 'ulasilamadi' } }), gorunurDurum: null, sunucuAcar: true,
    } as unknown as React.ComponentProps<typeof KalipP05>['baglam'];
    dilSec('en');
    const r = ciz(<KalipP05 baglam={baglam} />);
    const m = metinler(r.root);
    for (const s of ['WAITING', 'MOST MOVING · 15M', 'BTC', 'ETH', 'SOL', 'OFFLINE · PAUSED', 'OFFLINE', 'EMPTY · NO ENTRIES YET']) expect([s, m.includes(s)]).toEqual([s, true]);
    expect(r.root.findAll(x => x.props.testID === 'p05-tekrar-bos').length).toBeGreaterThan(0);
    expect(m.includes('ROUND REPLAY')).toBe(true);
    // kart başlığı Train metin kapısından (genel katalog değil): TR karede çevrilmemiş kalmıştı
    dilSec('tr');
    const tr = metinler(ciz(<KalipP05 baglam={baglam} />).root);
    for (const s of ['TUR GERİ GÖSTERİMİ', 'BEKLİYOR', 'SON KAPANIŞ']) expect([s, tr.includes(s)]).toEqual([s, true]);
    dilSec('en');
    expect(r.root.findAll(x => (x.type as { name?: string }).name === 'TrainGrafigi').length).toBe(0);
  });
});

// ── Q4 ─────────────────────────────────────────────────────────────────────
describe('Q4 doktrin', () => {
  it('kip adla seçilmez · literal renk yok · tek grafik örneği · tekrar klines piyasa servisinden', () => {
    for (const f of ['kalip/tpSlTur/P05.tsx', 'kalip/tpSlTur/P05Parcalar.tsx']) {
      const s = oku(f);
      expect([f, /#[0-9a-fA-F]{3,8}\b|rgba?\(|apiClient|\/sk\/train|ders\.id === |dersId === /.exec(s)?.[0] ?? null]).toEqual([f, null]);
    }
    expect(oku('kalip/tpSlTur/P05.tsx').match(/<TrainGrafigi /g)).toHaveLength(1);
    expect(oku('kalip/tpSlTur/P05Parcalar.tsx')).toMatch(/import \{ piyasaServisi \} from '..\/..\/..\/..\/piyasa\/servis'/);
    expect(oku('kalip/tpSlTur/P05Parcalar.tsx')).not.toMatch(/react-native-webview/);
  });
});
