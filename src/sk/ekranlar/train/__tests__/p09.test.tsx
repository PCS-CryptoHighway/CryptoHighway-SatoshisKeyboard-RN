/**
 * R-8 · P09 `rejim` (TRAIN-ESLIK dalga 1) — iOS `SKKalipRejim` + `SKP09Parcalari` + `SKP09Karnesi` ikizine ve Server'a çivili.
 *   T1 saf katman = iOS probe'u `sk_p09_okuma_probe.swift`nin iddiaları, iOS'un KENDİ fikstürü `sk_p09_t9_fikstur.json` üzerinde
 *      (RN okuyucularından geçerek). Probe Swift iddiası yazar: burada elle aktarıldı; probe gövdesi, iOS P09-SAF, SKP09Sunum,
 *      model bloğu, karne P09-SAF ve `SKKalipRejim` sha ile çivili (iOS bir vakayı ya da kuralı değiştirirse 🔴, yeniden aktar).
 *   T2 kare 4–5 = iOS nöbeti `sk_p09_karne_guard.py`nin KENDİ kâhini (`kahin` · `TR_ELLE` · `BOZUK`, `python3 -I`) iOS karne
 *      fikstürünün 6 durumu (Server S-P09 kalıbının gerçek karnesi, BTCUSDT 15m) üzerinde EN + TR + bozuk karne.
 *   T3 Server: P09 `rejim` yayında; SYM/MAXO; kilit gövdesi = `RejimGovdesiSemasi`; kilit ve BOX_CHANGED nedenleri Server listesi.
 *   T4 görünüm EN + TR: önizleme ritmi (etkinken, kapanışta bir kez, kilitten sonra baştan) · kilit paneli (kutu · ATR · yuva ·
 *      sebep · SPACE geri sayımı · OFFLINE · sunucu satırı · OFFLINE korunur · kayıt bekleniyor) · kilit gövdesi · ret satırları ·
 *      liste + ayrıntı · olay tostu + sesi (açılışta yok, bir kez, turu kapatan sonuçta ses yok) · grafik bantları + eşikler · karne.
 *   T5 doktrin: P09 dosyalarında istek yolu, `* 100` / `/ 100`, literal renk, `toUpperCase` yok.
 *   T6 kayıt satırları: `rejim` kayıtlı ve oynanır; `KALIP_KARNELERI.P09`; oynatıcı sefer sürerken okuma varsa karneyi çizer.
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as crypto from 'crypto';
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
const mockSes: string[] = [];
jest.mock('../../../fx/fx', () => ({
  fx: {
    eylem: (s: string, h: string) => { mockSes.push(`eylem:${s}:${h}`); },
    sistem: (s: string, h: string) => { mockSes.push(`sistem:${s}:${h}`); },
  },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../kalip/rejim/sunum';
import { KalipRejim, onizlemeHali, p09HataMetni, p09Katmanlari, BOS_ONIZLEME } from '../kalip/KalipRejim';
import { P09Karnesi, P09OkumaAyrintisi } from '../kalip/rejim/P09Parcalar';
import { cumleMetni } from '../karne/OgretmenCumlesi';
import { KALIP_KAYDI, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi, oynanirMi } from '../bicim';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import { REJIM_KILIT_NEDENLERI, KUTU_DEGISTI_NEDENLERI } from '../sozlesme/sunucu';
import { hataSinifla, type TrainHatasi } from '../servis';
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
const sha12 = (s: string) => crypto.createHash('sha256').update(s, 'utf8').digest('hex').slice(0, 12);

type Ornek = { ad: string; yanit: unknown };
type Fikstur = { onizleme: Ornek[]; gorunurDurum: Ornek[]; hata: Array<{ ad: string; status: number; govde: { code: string; details?: unknown }; beklenen: string }> };
const fikstur = (): Fikstur => JSON.parse(git(IOS, 'tools/numbers/sk_p09_t9_fikstur.json')!);
const ham = (liste: Ornek[], ad: string) => liste.find(o => o.ad === ad)!.yanit as HamNesne;
const on = (ad: string) => S.onizlemeDurumu(ham(fikstur().onizleme, ad))!;
const gd = (ad: string) => S.gorunurDurumu(ham(fikstur().gorunurDurum, ad))!;
/** `uc`un doğru/yanlış eşi: aynı okuma, sunucunun olay anahtarı `.dogru`/`.yanlis` (fikstürden türetilen sınav girdisi). */
const sonuclu = (st: 'trend' | 'range', son: 'dogru' | 'yanlis', id = 'o9') => ({
  ...(ham(fikstur().gorunurDurum, 'uc').okumalar as HamNesne[])[1], id, n: 1, st, olay: { anahtar: `train:p09.olay.${st}.${son}`, degerler: {} },
});

// ── T1 · iOS probe ────────────────────────────────────────────────────────

describe('T1 saf katman = iOS sk_p09_okuma_probe (iOS fikstürü)', () => {
  olcumlu(iosVar, 'iOS')(`T1a aktarılan bloklar ref'tekiler (iOS ${IOS.ref}; değişirse yeniden aktar)`, () => {
    const PROBE = git(IOS, 'tools/numbers/sk_p09_okuma_probe.swift')!;
    const PARCA = git(IOS, 'CryptoHighway/SK/Train/SKP09Parcalari.swift')!;
    const MODEL = git(IOS, 'CryptoHighway/SK/Train/SKTrainModelleri.swift')!;
    const KARNE = git(IOS, 'CryptoHighway/SK/Train/SKP09Karnesi.swift')!;
    const KALIP = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipRejim.swift')!;
    expect(sha12(PROBE.slice(PROBE.indexOf('let zs = uc.okumalar'), PROBE.lastIndexOf('print("IDDIA')))).toBe('f79db82c57b1');
    expect(sha12(/\/\/ P09-SAF:BAS\n([\s\S]*?)\/\/ P09-SAF:SON/.exec(PARCA)![1])).toBe('92cd5909832d');
    expect(sha12(PARCA.slice(PARCA.indexOf('enum SKP09Sunum'), PARCA.indexOf('// MARK: - Kare 1 sayaç')))).toBe('e47cc028f6ac');
    const a = MODEL.indexOf('// MARK: - rejim (P09)');
    expect(sha12(MODEL.slice(a, MODEL.indexOf('// MARK: - ', a + 10)))).toBe('336341b5954f');
    expect(sha12(/\/\/ P09-SAF:BAS\n([\s\S]*?)\/\/ P09-SAF:SON/.exec(KARNE)![1])).toBe('af6dde55bfd1');
    expect(sha12(KALIP.slice(KALIP.indexOf('struct SKKalipRejim')))).toBe('955adcc2acc0');
  });
  olcumlu(iosVar, 'iOS')('okuyucular: önizlemenin beş dalı · görünür durum (run/mixed/void, konum/sonKonum, olay, bekliyor) · bozuk → null', () => {
    const h = on('hazir');
    expect([h.kilitAcik, h.neden, h.kutu?.sonMumMs, h.atr, h.canli?.fiyat]).toEqual([true, null, 1793845800000, 310.4, 94980.1]);
    expect([on('space').neden, on('space').kalanMum, on('space').sonrakiKilitMs]).toEqual(['SPACE', 3, 1793849400000]);
    expect([on('hazirDegil').kutu, on('hazirDegil').atr, on('offline').neden, on('turDolu').neden]).toEqual([null, null, 'OFFLINE', 'TUR_DOLU']);
    const u = gd('uc');
    expect([u.okumalar.map(z => z.st), u.bekliyor, u.canli, u.sayac.serbest, u.turYeri]).toEqual([['run', 'mixed', 'void'], 'KAYIT_BEKLENIYOR', null, 0, { turNo: 1, yer: 3 }]);
    expect([u.okumalar[0].konum, u.okumalar[1].sonKonum, u.okumalar[2].sonKonum]).toEqual([{ yer: 'ICERIDE', atr: 0 }, { yer: 'UST', atr: 0.42 }, null]);
    expect([gd('bos').okumalar.length, gd('bos').sayac.serbest]).toEqual([0, 3]);
    // iOS retleri: bilinmeyen durum / karar · n < 1 · pencereMum < 1 · kesirli sayı → bütün durum null; bilinmeyen neden → bilinmeyen.
    const z0 = (ham(fikstur().gorunurDurum, 'uc').okumalar as HamNesne[])[0];
    const bozuk = (o: HamNesne) => S.gorunurDurumu({ ...ham(fikstur().gorunurDurum, 'uc'), okumalar: [{ ...z0, ...o }] });
    expect([{ st: 'yeni' }, { rejim: 'YANA' }, { n: 0 }, { pencereMum: 0 }, { k: 1.5 }, { lockT: null }].map(bozuk)).toEqual([null, null, null, null, null, null]);
    expect(bozuk({ konum: { yer: 'ICERIDE', atr: -1 } })!.okumalar[0].konum).toBeNull();
    expect(S.gorunurDurumu({ ...ham(fikstur().gorunurDurum, 'bos'), sayac: { acik: 0, puanlanan: 0, dogru: 0 } })!.sayac.serbest).toBeNull();
    expect(S.onizlemeDurumu({ ...ham(fikstur().onizleme, 'turDolu'), neden: 'YENI' })!.neden).toBe('bilinmeyen');
    expect([S.onizlemeDurumu({ ...ham(fikstur().onizleme, 'hazir'), kalip: 'bolge' }), S.gorunurDurumu(null)]).toEqual([null, null]);
  });
  olcumlu(iosVar, 'iOS')('kilit gövdesi · sebep (ara hâl 2) · bantlar · liste + odak · doğruluk · olay farkı · ses · tazeleme · sunucu satırı sınıfı', () => {
    const [hazir, space, hd, off] = ['hazir', 'space', 'hazirDegil', 'offline'].map(on);
    const zs = gd('uc').okumalar;
    expect(S.kilitGovdesi('TREND', hazir)).toEqual({ rejim: 'TREND', kutuSonMumMs: hazir.kutu!.sonMumMs });
    expect([S.kilitGovdesi('YATAY', space), S.kilitGovdesi('YATAY', null), S.kilitGovdesi('TREND', off), S.kilitGovdesi('TREND', hd)]).toEqual([null, null, null, null]);
    expect(S.sebep(hazir, false)).toBeNull();
    expect(S.sebep(space, false)).toEqual({ tur: 'kapi', neden: 'SPACE', kalanMum: 3, sonrakiKilitMs: space.sonrakiKilitMs });
    expect(S.sebep(hd, false)).toEqual({ tur: 'kapi', neden: 'HAZIR_DEGIL', kalanMum: null, sonrakiKilitMs: null });
    expect(S.sebep(off, false)).toEqual({ tur: 'kapi', neden: 'OFFLINE', kalanMum: null, sonrakiKilitMs: null });
    expect([S.sebep(null, true), S.sebep(null, false)]).toEqual([{ tur: 'kapi', neden: 'OFFLINE', kalanMum: null, sonrakiKilitMs: null }, { tur: 'bekliyor' }]);
    // iOS `SKP09Parcalari` :62 — kilit açık ama kutu ya da ATR yoksa kapı kapalı kalır (uydurma kutu çizilmez).
    expect([S.sebep({ ...hazir, kutu: null }, false)?.tur, S.sebep({ ...hazir, atr: null }, false)?.tur]).toEqual(['kapi', 'kapi']);
    const b15 = S.bantlar(hazir, zs, '15m', false);
    const b1h = S.bantlar(hazir, zs, '1h', false);
    const taslak = b15.find(b => b.taslak)!;
    expect([taslak.ust, taslak.alt, taslak.baslangicSn]).toEqual([hazir.kutu!.ust, hazir.kutu!.alt, hazir.kutu!.baslangic['15m'] / 1_000]);
    expect(b1h.find(b => b.taslak)!.baslangicSn).toBe(hazir.kutu!.baslangic['1h'] / 1_000);
    expect(b15.filter(b => !b.taslak).length).toBe(zs.filter(S.suruyor).length);
    expect(S.bantlar(hazir, zs, '15m', true).every(b => !b.taslak) && S.bantlar(hd, [], '15m', false).length === 0).toBe(true);
    const l = S.liste(zs);
    expect([S.suruyor(l[0]), l.length <= 3]).toEqual([true, true]);
    expect(S.odak(zs)!.st).toBe('run');
    const biten = zs.filter(z => !S.suruyor(z));
    expect(S.odak(biten)!.id).toBe(biten.reduce((m, z) => ((z.resT ?? 0) > (m.resT ?? 0) ? z : m)).id);
    expect(zs.filter(z => z.st === 'mixed' || z.st === 'void').every(z => S.dogru(z) === null)).toBe(true);
    expect(S.yeniSonuclar(null, zs)).toEqual([]);
    const eski = Object.fromEntries(zs.map(z => [z.id, 'run'])) as Record<string, S.Durum>;
    const yeniler = S.yeniSonuclar(eski, zs);
    expect([yeniler.length, S.yeniSonuclar(S.iz(zs), zs).length]).toEqual([biten.length, 0]);
    expect(yeniler.every(z => S.ses(z) === 'soluk')).toBe(true);
    expect([S.tazelemeBeklemesi(10_000, 4_000, 0), S.tazelemeBeklemesi(1_000, 4_000, 0), S.tazelemeBeklemesi(10_000, 4_000, 35)]).toEqual([6, 1, 41]);
    expect(S.sunucuHatasi(429)).toBe('sinirli');
    expect([400, 403, 404, 409, 422, 499].every(d => S.sunucuHatasi(d) === 'istekReddi')).toBe(true);
    expect([500, 502, 503, 599, 399].every(d => S.sunucuHatasi(d) === 'sunucu')).toBe(true);
    // Doğruluk ve ses sunucunun olay anahtarından (iOS `dogru`/`ses`).
    const [d, y] = [sonuclu('trend', 'dogru'), sonuclu('range', 'yanlis')].map(o => S.gorunurDurumu({ ...ham(fikstur().gorunurDurum, 'uc'), okumalar: [o] })!.okumalar[0]);
    expect([S.dogru(d), S.dogru(y), S.ses(d), S.ses(y), S.sonucRolu(d), S.sonucRolu(y), S.sonucRolu(zs[0]), S.sonucRolu(zs[1])])
      .toEqual([true, false, 'kazanc', 'kayip', 'kazanc', 'zarar', 'veri', 'soluk']);
  });
  olcumlu(iosVar, 'iOS')('biçimler EN + TR (iOS SKP09Sunum): kutu · konum · ATR · yön payı · sebep · geri sayım · sayaç · yuva · süren hücresi', () => {
    const zs = gd('uc').okumalar;
    dilde('en');
    expect([S.kutuMetni(95420.5, 94110.2), S.atrMetni(4.22), S.payMetni(0.31), S.fiyatMetni(95730.9), S.fiyatMetni(null)]).toEqual(['$94,110 – 95,421', '4.22 ATR', '31%', '$95,731', '—']);
    expect([S.konumMetni({ yer: 'ICERIDE', atr: 0 }), S.konumMetni({ yer: 'UST', atr: 0.42 }), S.konumMetni({ yer: 'ALT', atr: 1.5 }), S.konumMetni(null)]).toEqual(['INSIDE', '+0.42 ATR', '-1.50 ATR', '—']);
    expect(S.sebepMetni({ tur: 'kapi', neden: 'SPACE', kalanMum: 3, sonrakiKilitMs: 0 })).toBe('Next read opens after 3 more closed candles, so each read gets its own box.');
    expect(S.sebepMetni({ tur: 'kapi', neden: 'SPACE', kalanMum: 1, sonrakiKilitMs: 0 })).toBe('Next read opens after 1 more closed candle, so each read gets its own box.');
    expect([S.sebepMetni({ tur: 'kapi', neden: 'SPACE', kalanMum: null, sonrakiKilitMs: 0 }), S.sebepMetni({ tur: 'bekliyor' }), S.sebepMetni({ tur: 'kapi', neden: 'bilinmeyen', kalanMum: null, sonrakiKilitMs: null })]).toEqual([null, null, null]);
    expect([S.kalanMetni(1_000 + 125_400, 1_000), S.kalanMetni(1_000, 5_000), S.kalanMetni(1_500, 1_000)]).toEqual(['02:06', '00:00', '00:01']);
    expect([S.sayacHucreleri(null, 3), S.sayacHucreleri({ acik: 0, puanlanan: 0, dogru: 0 }, 3), S.sayacHucreleri({ acik: 2, puanlanan: 3, dogru: 2 }, 3), S.sayacHucreleri({ acik: 1, puanlanan: 0, dogru: 0 }, null)])
      .toEqual([['—', '—', '—'], ['0 / 3', '0', '—'], ['2 / 3', '3', '2 / 3'], ['—', '0', '—']]);
    expect([S.yuvaMetni(1, 3), S.yuvaMetni(null, 3), S.yuvaMetni(1, null)]).toEqual(['1 OF 3 FREE', null, null]);
    expect(S.surenHucresi(zs[0], zs[0].winStart + 1)).toBe('5/16 · INSIDE');
    expect(S.surenHucresi({ ...zs[0], k: 0 }, zs[0].winStart - 1)).toBe(`STARTS ${S.saatMetni(zs[0].winStart)}`);
    dilde('tr');
    expect([S.kutuMetni(95420.5, 94110.2), S.atrMetni(4.22), S.payMetni(0.31), S.konumMetni({ yer: 'UST', atr: 0.42 }), S.konumMetni({ yer: 'ICERIDE', atr: 0 })]).toEqual(['$94.110 – 95.421', '4,22 ATR', '%31', '+0,42 ATR', 'İÇERİDE']);
    expect([S.yuvaMetni(1, 3), S.sebepMetni({ tur: 'kapi', neden: 'OFFLINE', kalanMum: null, sonrakiKilitMs: null })]).toEqual(['3 YUVADAN 1 BOŞ', 'ÇEVRİMDIŞI. Canlı veri dönene kadar okuma kilitli.']);
    dilde('en');
  });
  olcumlu(iosVar, 'iOS')('hata sınıfları (iOS t9 fikstürü): BOX_CHANGED iki neden + nedensiz · P09 retleri · SPACE kalanMum satırı', () => {
    for (const h of fikstur().hata) {
      const s = hataSinifla({ status: h.status, code: h.govde.code, details: h.govde.details } as never);
      if (h.beklenen.startsWith('kutuDegisti')) expect([h.ad, s]).toEqual([h.ad, { tur: 'kutuDegisti', neden: h.beklenen.endsWith('.nil') ? undefined : h.beklenen.split('.')[1] }]);
    }
    dilde('en');
    expect(p09HataMetni({ tur: 'rejimReddi', neden: 'SPACE', kalanMum: 2 })).toBe('Next read opens after 2 more closed candles, so each read gets its own box.');
    expect(p09HataMetni({ tur: 'rejimReddi', neden: 'SPACE' })).toBe('That choice is not valid for this round.');
    expect(p09HataMetni({ tur: 'kutuDegisti', neden: 'KAPANIS' })).toBe('A new candle closed and the box moved. Check it and lock again.');
    expect(p09HataMetni({ tur: 'rejimReddi', neden: 'MAXO' })).toBe('3 reads are open. A slot frees when one is scored.');
  });
});

// ── T2 · kare 4–5 = iOS P09 karne nöbetinin kâhini ───────────────────────

type K4 = { baslik: string; okumalar: string[][][]; sayilar: string[][]; rozet: string[]; aciklama: string | null; tumTurlar: string };
type K5 = { baslik: string; dogru: string[]; sayilar: string[][]; bos: string | null };
const karneFiksturu = () => JSON.parse(git(IOS, 'tools/numbers/sk_p09_karne_fikstur.json')!) as { durumlar: Array<{ ad: string; karne: HamNesne }> };
const kahin = (): { K: Array<{ tur: K4; ders: K5 }>; TR: Record<string, { tur: Partial<K4>; ders: Partial<K5> }>; BOZUK: Record<string, unknown> } => {
  const src = git(IOS, 'tools/numbers/sk_p09_karne_guard.py')!;
  const blok = src.slice(src.indexOf('def n0('), src.indexOf('\ndef oku('));
  const fx = JSON.stringify(karneFiksturu().durumlar.map(d => d.karne));
  const r = spawnSync('python3', ['-I', '-c', `import json, sys\nfrom decimal import Decimal, ROUND_HALF_UP\n${blok}\nS = json.loads(sys.stdin.read())\nprint(json.dumps({"K": [kahin(s) for s in S], "TR": TR_ELLE, "BOZUK": BOZUK}))`], { encoding: 'utf8', input: fx });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};
const turKanon = (k: S.TurKarnesi): K4 => ({
  baslik: k.baslik,
  okumalar: k.okumalar.map(o => [o.no, o.okuma, o.kutu, o.sonuc, o.isaret].map(h => [h.metin, h.rol])),
  sayilar: k.sayilar.map(s => [s.etiket, s.deger, s.rol]),
  rozet: [k.rozet.metin, k.rozet.rol],
  aciklama: k.aciklama,
  tumTurlar: k.tumTurlar,
});
const dersKanon = (k: S.DersKarnesi): K5 => ({ baslik: k.baslik, dogru: [k.dogru.metin, k.dogru.rol], sayilar: k.sayilar.map(s => [s.etiket, s.deger, s.rol]), bos: k.bos });

describe('T2 kare 4–5 = iOS sk_p09_karne_guard kâhini', () => {
  olcumlu(iosVar, 'iOS')(`kâhin bloğu ref'teki (iOS ${IOS.ref}) · 6 gerçek karne EN · TR elle 3 durum · bozuk karne`, () => {
    const src = git(IOS, 'tools/numbers/sk_p09_karne_guard.py')!;
    expect(sha12(src.slice(src.indexOf('def n0('), src.indexOf('\ndef oku(')))).toBe('ab620a94d7f9');
    const k = kahin();
    const durumlar = karneFiksturu().durumlar;
    expect(durumlar.map(d => d.ad).sort()).toEqual(['bos', 'ikinci-acik', 'seri', 'tek-sure', 'ucuncu-void', 'void']);
    dilde('en');
    durumlar.forEach((d, i) => {
      const tur = turKanon(S.turKarnesi(d.karne, null));
      // Kâhin SERI açıklamasını `None` yazar (gold yok); SURESI_DOLDU satırı kâhinde yok (I-P09c, Server satırı ayrı sınanır).
      if ((d.karne as { tur: { rozet: string } }).tur.rozet === 'SURESI_DOLDU') return;
      expect([d.ad, tur]).toEqual([d.ad, k.K[i].tur]);
      expect([d.ad, dersKanon(S.dersKarnesi(d.karne))]).toEqual([d.ad, k.K[i].ders]);
    });
    dilde('tr');
    for (const [ad, beklenen] of Object.entries(k.TR)) {
      const d = durumlar.find(x => x.ad === ad)!;
      const tur = turKanon(S.turKarnesi(d.karne, null));
      const ders = dersKanon(S.dersKarnesi(d.karne));
      for (const [a, v] of Object.entries(beklenen.tur)) expect([ad, a, (tur as Record<string, unknown>)[a]]).toEqual([ad, a, v]);
      for (const [a, v] of Object.entries(beklenen.ders)) expect([ad, a, (ders as Record<string, unknown>)[a]]).toEqual([ad, a, v]);
    }
    dilde('en');
    // Bozuk karne (kâhinin BOZUK'u): okunan 1, okuma satırı alanları eksik → «—», sayılar «—», rozet «—».
    const b = k.BOZUK as { baslik: string; okuma: string[][][]; sayilar: string[][]; rozet: string[]; tumTurlar: string; dersBaslik: string; dogru: string[]; dersSayilar: string[][] };
    const bk = { tur: { okunan: 1, okumalar: [{ n: 1, st: 'x' }] }, ders: {} };
    const bt = turKanon(S.turKarnesi(bk, null));
    const bd = dersKanon(S.dersKarnesi(bk));
    expect([bt.baslik, bt.okumalar, bt.sayilar, bt.rozet, bt.tumTurlar, bd.baslik, bd.dogru, bd.sayilar]).toEqual([b.baslik, b.okuma, b.sayilar, b.rozet, b.tumTurlar, b.dersBaslik, b.dogru, b.dersSayilar]);
  });
  olcumlu(iosVar, 'iOS')('SERI gold: satır yalnız gerçek gold + katalog sözüyle; SURESI_DOLDU rozeti + Server satırı', () => {
    dilde('en');
    const seri = karneFiksturu().durumlar.find(d => d.ad === 'seri')!.karne;
    expect([S.turKarnesi(seri, null).aciklama, S.turKarnesi(seri, 25).aciklama]).toEqual([null, 'Gold · counts for Daily Quests and the season.']);
    const sure = { tur: { okunan: 2, rozet: 'SURESI_DOLDU', sureSatiri: { anahtar: 'train:p09.sure.kapandi', degerler: { p1: { tur: 'sayi', deger: 2, ondalik: 0 }, p2: { tur: 'sayi', deger: 14, ondalik: 0 } } } }, ders: {} };
    const t = S.turKarnesi(sure, null);
    expect([t.rozet, t.aciklama]).toEqual([{ metin: 'EXPIRED', rol: 'soluk' }, 'Round closed with 2/3 reads: no new read for 14 days. No streak.']);
    expect(S.turKarnesi({ tur: { okunan: 2, rozet: 'YENI' } }, null).rozet).toEqual({ metin: '—', rol: 'soluk' });
    // iOS `SKP09Karnesi` :154 — tanınmayan rozet okuma varken satırsız; okuma yokken pilotun boş hâli satırı.
    expect(S.turKarnesi({ tur: { okunan: 2, rozet: 'YENI' } }, null).aciklama).toBeNull();
    expect(S.turKarnesi({ tur: { okunan: 0, rozet: 'YENI' } }, null).aciklama).toBe(S.turKarnesi({ tur: { okunan: 0, rozet: 'ACIK' } }, null).aciklama);
    expect(S.turKarnesi({ tur: { okunan: 0, rozet: 'ACIK' } }, null).aciklama).not.toBeNull();
    // iOS :211 — `hazir` yalnız açık `true`; alan yoksa sayılar «—».
    expect([S.dersKarnesi({ ders: { puanlanan: 3, dogru: 2 } }).dogru, S.dersKarnesi({ ders: { puanlanan: 3, dogru: 2, hazir: true } }).dogru.metin]).toEqual([{ metin: '—', rol: 'soluk' }, '2 / 3']);
    expect([S.okumaVar(null), S.okumaVar({ tur: { okunan: 0 } }), S.okumaVar({ tur: { okunan: 1 } })]).toEqual([false, false, true]);
  });
});

// ── T3 · Server ───────────────────────────────────────────────────────────

const sunucuDersi = () => JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p09.json')!) as { kalip: string; durum: string; sabitler: DersDetay['sabitler'] };

describe('T3 Server', () => {
  olcumlu(serverVar, 'Server')('P09 rejim yayında; SYM + MAXO; kilit gövdesi = RejimGovdesiSemasi; kilit + BOX_CHANGED nedenleri Server listesi', () => {
    const d = sunucuDersi();
    expect([d.kalip, d.durum, d.sabitler.SYM?.deger, S.maxoOku(d.sabitler)]).toEqual(['rejim', 'yayinda', 'BTCUSDT', 3]);
    const k = git(SERVER, 'src/features/sk-train/kalip/rejim.ts')!;
    const govde = /export const RejimGovdesiSemasi = z\.object\(\{([^}]*)\}\)\.strict\(\)/.exec(k)![1];
    expect([...govde.matchAll(/(\w+): /g)].map(x => x[1]).sort()).toEqual(Object.keys(S.kilitGovdesi('TREND', { kilitAcik: true, kutu: { sonMumMs: 1 } } as S.Onizleme)!).sort());
    expect(govde).toContain("z.enum(['TREND', 'YATAY'])");
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')!;
    const liste = (ad: string) => [.../'(\w+)'/g[Symbol.matchAll](new RegExp(`${ad} = \\[([^\\]]*)\\]`).exec(sema)![1])].map(x => x[1]);
    expect([liste('REJIM_KILIT_NEDENLERI'), liste('KUTU_DEGISTI_NEDENLERI')]).toEqual([[...REJIM_KILIT_NEDENLERI], [...KUTU_DEGISTI_NEDENLERI]]);
    expect([...REJIM_KILIT_NEDENLERI]).toEqual([...S.KILIT_NEDENLERI]);
  });
});

// ── T4 · görünüm ──────────────────────────────────────────────────────────

const SIMDI = 1_793_846_800_000; // önizlemenin `sonrakiKapanisMs`inden 800 sn önce; okuma #1 penceresi açılmadan
const turOf = (gorunur: unknown, o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'rejim', durum: 'ACIK', sembol: 'BTCUSDT', aralik: '15m', acilisMumMs: null, kapanisMumMs: null,
  karar: {}, sonuc: null, netP1x: null, ucretP1x: 0, oyuncuKarari: false, kararAni: null, kapatan: null, sinyalId: null,
  olusturuldu: '2026-11-13T08:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: gorunur as HamNesne, ...o,
});
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P09', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: null, bitenTur: 0, acildi: '2026-11-13T08:00:00.000Z', bitti: null,
  turlar: [], karne: null, siradakiTur: null, ...o,
} as Sefer);
const SABITLER = { SYM: { deger: 'BTCUSDT' }, MAXO: { deger: 3 } };
const dersOf = (): DersDetay => ({ id: 'P09', kalip: 'rejim', sabitler: serverVar ? sunucuDersi().sabitler : SABITLER, sonucCumleleri: { 'train:p09.olay.mixed': 'Read #{{p1}} ended UNDECIDED.', 'train:p09.olay.trend.dogru': 'Read right: TREND.' } } as unknown as DersDetay);
type Cevap = { veri?: unknown; hata?: TrainHatasi };
const kur = async (o: { tur?: Tur | null; etkin?: boolean; cevap?: () => Cevap; turAc?: () => Promise<TrainHatasi | null> }) => {
  const kilitler: HamNesne[] = [];
  let istek = 0;
  const tur = o.tur ?? null;
  const baglam = (t: Tur | null, etkin = o.etkin ?? true): KalipBaglami => ({
    ders: dersOf(), sefer: seferOf({ turlar: t ? [t] : [] }), tur: t,
    turAc: async k => { kilitler.push(k); return o.turAc ? o.turAc() : null; },
    kararVer: async () => null,
    okumaHatasi: null, yenidenSor: () => {}, etkin, gorunurDurum: t?.gorunurDurum ?? null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown) => {
      istek++;
      const c: Cevap = (o.cevap ?? (() => ({ veri: ham(fikstur().onizleme, 'hazir') })))();
      if (c.hata) return { hata: c.hata };
      const v = coz(c.veri);
      return v === null ? { hata: { tur: 'ulasilamadi' } } : { veri: v };
    }) as unknown as KalipBaglami['onizleme'],
  });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipRejim baglam={baglam(tur)} />); await Promise.resolve(); });
  const guncelle = async (t: Tur | null, etkin?: boolean) => { await act(async () => { r.update(<KalipRejim baglam={baglam(t, etkin)} />); await Promise.resolve(); }); };
  return { r, kilitler, istek: () => istek, guncelle };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const yazi = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => {
  const d = r.root.findAll(n => n.props.testID === id && (n.type as unknown) === 'Text')[0];
  const c = d.props.children;
  return Array.isArray(c) ? c.join('') : (c as string);
};
const tus = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(x => x.props.testID === id && typeof x.props.basildi === 'function')[0];
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  await act(async () => { tus(r, id).props.basildi(); await Promise.resolve(); await Promise.resolve(); });
};
const ertele = async (ms: number) => {
  await act(async () => { jest.advanceTimersByTime(ms); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
};
const sonGrafik = () => mockGrafik.p.at(-1) as { sembol: string; aralik: string; bantlar: Array<{ id: string; ust: number; dolguOpakligi: number; etiket: string | null; baslangicSn: number | null }>; cizgiler: Array<{ id: string; fiyat: number; stil: string }> };

describe('T4 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers({ now: SIMDI }); dilde('en'); mockGrafik.p = []; mockSes.length = 0; });
  afterEach(() => jest.useRealTimers());

  olcumlu(iosVar, 'iOS')('ilk kilit: sayaç 0/3 · kutu + ATR · soru satırı · iki tuş açık · grafikte taslak «LAST 4H» bandı · kilit gövdesi · kilitten sonra önizleme baştan', async () => {
    const { r, kilitler, istek } = await kur({});
    expect([yazi(r, 'p09-kutu'), yazi(r, 'p09-atr'), say(r, 'p09-soru'), say(r, 'p09-bos'), say(r, 'p09-ipucu')]).toEqual(['$94,110 – 95,421', 'ATR $310', 1, 1, 1]);
    expect(metin(r)).toContain('0 / 3');
    expect([tus(r, 'p09-TREND').props.acik, tus(r, 'p09-YATAY').props.acik, tus(r, 'p09-YATAY').props.etiket]).toEqual([true, true, 'RANGE']);
    const g = sonGrafik();
    expect([g.sembol, g.aralik, g.bantlar.map(b => [b.id, b.dolguOpakligi, b.etiket, b.baslangicSn]), g.cizgiler]).toEqual(['BTC', '15m', [['train.p09.taslak', 0.09, 'LAST 4H', 1793832300]], []]);
    expect(istek()).toBe(1);
    await bas(r, 'p09-TREND');
    expect(kilitler).toEqual([{ rejim: 'TREND', kutuSonMumMs: 1793845800000 }]);
    expect(istek()).toBe(2);
    // Kapanış anında bir kez tazelenir (sunucunun `sonrakiKapanisMs`i), öncesinde istek yok.
    await ertele(799_000);
    expect(istek()).toBe(2);
    await ertele(1_500);
    expect(istek()).toBe(3);
    // Segment 1H: bant sunucunun `1h` bar zamanından.
    await act(async () => { r.root.findAll(x => x.props.testID === 'p09-aralik' && typeof x.props.sec === 'function')[0].props.sec('1h'); });
    expect([sonGrafik().aralik, sonGrafik().bantlar[0].baslangicSn]).toEqual(['1h', 1793829600]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('kapı: SPACE çoğul + geri sayım · TUR_DOLU · HAZIR_DEGIL (kutu «—») · OFFLINE önizleme ve ulaşılamadı · 429 / 4xx sunucu satırı (OFFLINE değil)', async () => {
    const durum = async (c: () => Cevap) => {
      const k = await kur({ cevap: c });
      const sonuc = [metin(k.r), tus(k.r, 'p09-TREND').props.acik] as const;
      return { ...k, metin: sonuc[0], acik: sonuc[1] };
    };
    const sp = await durum(() => ({ veri: ham(fikstur().onizleme, 'space') }));
    expect([yazi(sp.r, 'p09-sebep'), yazi(sp.r, 'p09-geri-sayim'), sp.acik]).toEqual(['Next read opens after 3 more closed candles, so each read gets its own box.', '43:20', false]);
    await ertele(1_000);
    expect(yazi(sp.r, 'p09-geri-sayim')).toBe('43:19');
    await act(async () => { sp.r.unmount(); });
    const td = await durum(() => ({ veri: ham(fikstur().onizleme, 'turDolu') }));
    expect([td.metin.includes('All 3 reads of this round are locked.'), td.acik, say(td.r, 'p09-geri-sayim')]).toEqual([true, false, 0]);
    await act(async () => { td.r.unmount(); });
    const hd = await durum(() => ({ veri: ham(fikstur().onizleme, 'hazirDegil') }));
    expect([yazi(hd.r, 'p09-kutu'), yazi(hd.r, 'p09-atr'), yazi(hd.r, 'p09-sebep'), hd.acik]).toEqual(['—', 'ATR —', 'Waiting for 16 closed candles and ATR.', false]);
    await act(async () => { hd.r.unmount(); });
    const of = await durum(() => ({ veri: ham(fikstur().onizleme, 'offline') }));
    expect([yazi(of.r, 'p09-sebep'), of.acik, sonGrafik().bantlar]).toEqual(['OFFLINE. Reads are locked until live data returns.', false, []]);
    await act(async () => { of.r.unmount(); });
    const ul = await durum(() => ({ hata: { tur: 'ulasilamadi' } }));
    expect([yazi(ul.r, 'p09-sebep'), ul.acik, yazi(ul.r, 'p09-kutu')]).toEqual(['OFFLINE. Reads are locked until live data returns.', false, '—']);
    await act(async () => { ul.r.unmount(); });
    const sn = await durum(() => ({ hata: { tur: 'sinirli' } }));
    expect([yazi(sn.r, 'p09-sunucu'), say(sn.r, 'p09-sebep'), sn.acik]).toEqual(['Too many attempts. Give it a minute and try again.', 0, false]);
    await act(async () => { sn.r.unmount(); });
    const ir = await durum(() => ({ hata: { tur: 'istekReddi' } }));
    expect([yazi(ir.r, 'p09-sunucu'), ir.acik]).toEqual(['Invalid request', false]);
    await act(async () => { ir.r.unmount(); });
    // Kalıcı hata (sefer kapalı) önceki hâli değiştirmez ve ritmi bitirir.
    expect(onizlemeHali(BOS_ONIZLEME, { hata: { tur: 'seferKapali' } })).toBe(BOS_ONIZLEME);
  });
  olcumlu(iosVar, 'iOS')('ret satırları tuşların üstünde: 400 SPACE (kalanMum) zarar · 409 BOX_CHANGED soluk + önizleme yeniden', async () => {
    const { r, istek } = await kur({ turAc: async () => ({ tur: 'rejimReddi', neden: 'SPACE', kalanMum: 2 }) });
    await bas(r, 'p09-YATAY');
    expect(yazi(r, 'p09-hata')).toBe('Next read opens after 2 more closed candles, so each read gets its own box.');
    const s = r.root.findAll(x => x.props.testID === 'p09-hata' && x.props.renk !== undefined)[0].props.renk;
    await act(async () => { r.unmount(); });
    const k = await kur({ turAc: async () => ({ tur: 'kutuDegisti', neden: 'OTURUYOR' }) });
    await bas(k.r, 'p09-TREND');
    expect(yazi(k.r, 'p09-hata')).toBe('The 15M candle is settling. Lock again in a few seconds.');
    expect(k.r.root.findAll(x => x.props.testID === 'p09-hata' && x.props.renk !== undefined)[0].props.renk).not.toBe(s);
    expect(k.istek()).toBe(2);
    expect(istek()).toBe(2);
    await act(async () => { k.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('üç okuma (iOS uc): liste süren önce · kayıt bekleniyor «—» + amber satır · ayrıntı süren okuma · eşik çizgileri · kilitli bant .16 · yuva', async () => {
    const tur = turOf(ham(fikstur().gorunurDurum, 'uc'));
    const { r } = await kur({ tur });
    expect(say(r, 'p09-kayit-bekleniyor')).toBe(1);
    const satirlar = r.root.findAll(n => n.props.testID === 'p09-okuma' && typeof n.type === 'string');
    expect(satirlar.length).toBe(3);
    expect(yazi(r, 'p09-okuma-durum')).toBe('—');
    expect(say(r, 'p09-rozet-mixed') + say(r, 'p09-rozet-void')).toBeGreaterThanOrEqual(2);
    const a = metin(r);
    for (const s of ['#1 · LOCKED', 'TREND ABOVE', '$95,731', '$93,800', '4.22 ATR', '31%', 'PRICE VS BOX', 'INSIDE', '0 OF 3 FREE']) expect([s, a.includes(s)]).toEqual([s, true]);
    expect(yazi(r, 'p09-pencere')).toBe('—');
    const g = sonGrafik();
    expect(g.cizgiler.map(c => [c.id, c.fiyat, c.stil])).toEqual([['train.p09.trendUst', 95730.9, 'kesik'], ['train.p09.trendAlt', 93799.8, 'kesik']]);
    expect(g.bantlar.map(b => [b.id, b.dolguOpakligi, b.etiket])).toEqual([['train.p09.okuma.o1', 0.16, null], ['train.p09.taslak', 0.09, 'LAST 4H']]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('OFFLINE + kilitli okuma → «puan korunur» satırı · PUANLANIYOR · bozuk görünür durum → sayaç «—», boş liste', async () => {
    const u = ham(fikstur().gorunurDurum, 'uc');
    const z = (u.okumalar as HamNesne[])[0];
    const k = await kur({ tur: turOf({ ...u, bekliyor: 'PUANLANIYOR', okumalar: [{ ...z, k: 16 }] }), cevap: () => ({ veri: ham(fikstur().onizleme, 'offline') }) });
    expect([say(k.r, 'p09-offline-korunur'), say(k.r, 'p09-puanlaniyor'), yazi(k.r, 'p09-pencere')]).toEqual([1, 1, '16 / 16']);
    await act(async () => { k.r.unmount(); });
    const b = await kur({ tur: turOf({ ...u, okumalar: [{ ...z, st: 'yeni' }] }) });
    expect([say(b.r, 'p09-bos'), metin(b.r).includes('0 / 3')]).toEqual([1, false]);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('olay: açılışta eski sonuç çalmaz · süren → sonuç bir kez tost + ses · ikinci okuma tekrar yok · turu kapatan sonuçta ses yok · arka planda yok', async () => {
    const u = ham(fikstur().gorunurDurum, 'uc');
    const z = (u.okumalar as HamNesne[])[0];
    const k = await kur({ tur: turOf({ ...u, okumalar: [z, (u.okumalar as HamNesne[])[1]] }) });
    expect([mockSes, say(k.r, 'p09-toast')]).toEqual([[], 0]);
    const dogru = { ...z, st: 'trend', resT: SIMDI, olay: { anahtar: 'train:p09.olay.trend.dogru', degerler: {} } };
    await k.guncelle(turOf({ ...u, okumalar: [dogru, (u.okumalar as HamNesne[])[1]] }));
    expect(mockSes).toEqual(['eylem:win:success']);
    const tost = cumleMetni(dogru.olay as never, {})!;
    expect([tost.length > 0, say(k.r, 'p09-toast'), metin(k.r).includes(JSON.stringify(tost).slice(1, -1))]).toEqual([true, 1, true]);
    await k.guncelle(turOf({ ...u, okumalar: [dogru, (u.okumalar as HamNesne[])[1]] }));
    expect(mockSes).toEqual(['eylem:win:success']);
    await act(async () => { k.r.unmount(); });
    // Turu kapatan sonuç: tost var, ses oynatıcının.
    mockSes.length = 0;
    const kp = await kur({ tur: turOf({ ...u, okumalar: [z] }) });
    await kp.guncelle(turOf({ ...u, okumalar: [{ ...z, st: 'mixed', resT: SIMDI, olay: { anahtar: 'train:p09.olay.mixed', degerler: { p1: { tur: 'sayi', deger: 1, ondalik: 0 } } } }] }, { durum: 'KAPANDI' }));
    expect([mockSes, say(kp.r, 'p09-toast')]).toEqual([[], 1]);
    await act(async () => { kp.r.unmount(); });
    // Ekran etkin değilken (arkada) olay söylenmez.
    const ka = await kur({ tur: turOf({ ...u, okumalar: [z] }), etkin: false });
    await ka.guncelle(turOf({ ...u, okumalar: [{ ...z, st: 'range', resT: SIMDI, olay: { anahtar: 'train:p09.olay.range.yanlis', degerler: {} } }] }), false);
    expect([mockSes, ka.istek()]).toEqual([[], 0]);
    await act(async () => { ka.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('TR: kilit paneli, kural anahtarı ve ayrıntı iOS baytıyla', async () => {
    dilde('tr');
    const { r } = await kur({ tur: turOf(ham(fikstur().gorunurDurum, 'uc')) });
    const a = metin(r);
    for (const s of ['KUTU', 'SON 4SA', '$94.110 – 95.421', 'İÇERİDE =', 'YATAY', 'KARARSIZ', 'ÜSTTE TREND', '4,22 ATR', '%31', 'Okumaların', '3 YUVADAN 0 BOŞ']) expect([s, a.includes(s)]).toEqual([s, true]);
    expect(tus(r, 'p09-YATAY').props.etiket).toBe('YATAY');
    await act(async () => { r.unmount(); });
    dilde('en');
  });
  olcumlu(iosVar, 'iOS')('karne bölümü (P09Karnesi): kare 4 tablo + rozet + gold çipi · kare 5 boş hâli', async () => {
    const seri = karneFiksturu().durumlar.find(d => d.ad === 'seri')!.karne;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P09Karnesi ders={{ id: 'P09', kalip: 'rejim' }} sefer={seferOf({ durum: 'TAMAMLANDI', odul: { gold: 25, rozetId: null, sezon: null } } as Partial<Sefer>)} karne={seri} />); });
    expect([yazi(r, 'p09-karne-baslik'), say(r, 'p09-tablo-satiri'), yazi(r, 'p09-karne-aciklama'), metin(r).includes('+25')]).toEqual(['ROUND 1 · 3/3 CLOSED', 3, 'Gold · counts for Daily Quests and the season.', true]);
    await act(async () => { r.unmount(); });
    const v = karneFiksturu().durumlar.find(d => d.ad === 'void')!.karne;
    await act(async () => { r = ReactTestRenderer.create(<P09Karnesi ders={{ id: 'P09', kalip: 'rejim' }} sefer={seferOf()} karne={v} />); });
    expect([yazi(r, 'p09-karne-ders-baslik'), yazi(r, 'p09-karne-dogru'), metin(r).includes('Scored so far: 2.')]).toEqual(['READ RESULTS', '—', true]);
    await act(async () => { r.unmount(); });
  });
  it('grafik katmanları saf: OFFLINE taslak yok, süren okuma yoksa eşik yok', () => {
    const k = p09Katmanlari({ onizleme: null, okumalar: [], aralik: '15m', cevrimdisi: true, renk: r => r });
    expect(k).toEqual({ bantlar: [], cizgiler: [] });
  });
  olcumlu(iosVar, 'iOS')('biten okuma: eşik çizgisi yok · SON KAPANIŞ · KUTU sonKonum\'dan · PUANLANIYOR yalnız pencere dolunca', async () => {
    const zs = gd('uc').okumalar;
    const biten = zs.filter(z => !S.suruyor(z));
    expect(p09Katmanlari({ onizleme: null, okumalar: biten, aralik: '15m', cevrimdisi: false, renk: r => r }).cizgiler).toEqual([]);
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P09OkumaAyrintisi okuma={zs[1]} bekliyor={null} />); });
    expect([metin(r).includes('LAST CLOSE VS BOX'), metin(r).includes('+0.42 ATR'), metin(r).includes('PRICE VS BOX')]).toEqual([true, true, false]);
    await act(async () => { r.update(<P09OkumaAyrintisi okuma={zs[0]} bekliyor="PUANLANIYOR" />); });
    expect(say(r, 'p09-puanlaniyor')).toBe(0);
    await act(async () => { r.update(<P09OkumaAyrintisi okuma={{ ...zs[0], k: 16 }} bekliyor="PUANLANIYOR" />); });
    expect(say(r, 'p09-puanlaniyor')).toBe(1);
    await act(async () => { r.unmount(); });
  });
});

// ── T5 · doktrin ──────────────────────────────────────────────────────────

describe('T5 doktrin', () => {
  it('P09 dosyalarında istek yolu, yüzde çarpanı, literal renk, toUpperCase yok', () => {
    for (const f of ['kalip/KalipRejim.tsx', 'kalip/rejim/sunum.ts', 'kalip/rejim/P09Parcalar.tsx']) {
      const src = fs.readFileSync(path.join(D, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|toUpperCase|#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(src)]).toEqual([f, false]);
    }
  });
});

// ── T6 · kayıt satırları ──────────────────────────────────────────────────

describe('T6 kayıt satırları', () => {
  it('rejim kayıtlı + oynanır; KALIP_KARNELERI.P09; oynatıcı P09 seferi sürerken okuma varsa karneyi çizer (iOS SKDersOynatici :533)', () => {
    expect(KALIP_KAYDI.rejim).toBe(KalipRejim);
    expect(KALIP_KAYDI.rejim).not.toBe(KalipIskeleti);
    expect([oynanirMi('rejim'), dersOynanirMi({ id: 'P09', kalip: 'rejim', sabitler: {} })]).toEqual([true, true]);
    expect(KALIP_KARNELERI.P09).not.toBeNull();
    const src = fs.readFileSync(path.join(D, 'DersOynatici.tsx'), 'utf8');
    expect(src).toContain("(ders.kalip === 'rejim' && okumaVar(sefer.araKarne))");
  });
});
