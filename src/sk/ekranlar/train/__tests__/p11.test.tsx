/**
 * R-11 · P11 `tp-sl-tur/P11` «Fees inside R» (TRAIN-ESLIK dalga 2) — iOS `SKKalipTpSlTur` P11 kipi + `SKP11Karnesi` ikizine ve
 * Server'a çivili.
 *   K1 karne (kare 4 + 5) = iOS nöbeti `sk_p11_karne_guard.py`nin KENDİ kâhini (`kahin` + `TR_ELLE`, `python3 -I`, iOS EN
 *      strings + stringsdict) iOS karne fikstürünün 6 durumunda HER alan EN + elle TR tablosu; P11-SAF sınırları (azamiSatir,
 *      azamiSure) iOS kaynağının sayısı; X198 sapması (sente yuvarlanan ücret zarar rengi almaz).
 *   K2 kip yalnız sabitlerden (iOS `sk_tpsl_kip_yok_p11` eşi): Server `p11.json` sabit adları = iOS `sk_p11_sabit_adlari.txt`;
 *      ızgara = Server önizlemesinin `kaydirici`'si; P11'in ayırt edici adlarından biri düşerse P11 kipi seçilmez; P01/P05
 *      tetikleyicisi yok; K3 ders `denetimli` → oynanmaz (`RN_OYNANAN_KIPLER` değişmedi).
 *   K3 Server: START gövdesi = `P11OyuncuGovdesiSemasi` {iv, slAtr} (TP ve ATR yok); fikstür (`karne/train-r11/fikstur.json`,
 *      Server'ın KENDİ `p11Onizleme`/`tpSlEki.karne`/dolum fikstürü, c0b17302) sabitleri Server dersiyle aynı; Server'ın ara
 *      karnesi iOS fikstürünün `ara` vakasıyla aynı → K1 kâhini sunucu çıktısına da uygulanır.
 *   K4 saf satırlar EN + TR: önizleme (kare 2) · «aynı ücret» · bilet (kare 3) · seçim · geçerli cevap · tuş hâli · VOID.
 *   K5 görünüm: önizleme ritmi (etkin · mum/stop değişince hemen · 429 son cevabı tutar · hata düşürür · kalıcı durur) ·
 *      tur öncesi çizgi yok · grafiğe taban sembol (X199) · START gövdesi · açık tur bileti + kilitli mum · karne bölümü.
 *   K6 iOS kaynak çivileri: P11 dil anahtarları iOS'un P11 bölümüyle aynı küme · tablo sütun genişlikleri.
 *   K7 doktrin: P11 dosyalarında ders adı, istek yolu, para hesabı, literal renk, `toUpperCase` yok.
 */
import React from 'react';
import { spawnSync as spawnSyncHam, type SpawnSyncOptions } from 'child_process';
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

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { cogulMetinleri, cogulYolu } from '../../../../../tools/jest/cogulMetin';
import * as S from '../kalip/tpSlTur/P11Parcalar';
import { KalipP11, p11Cizgileri } from '../kalip/tpSlTur/P11';
import { KalipTpSlTur } from '../kalip/tpSlTur';
import { kipSec, RN_OYNANAN_KIPLER, tpSlOynanirMi, type P11Kurulum } from '../kalip/tpSlTur/kip';
import { onizlemeEtiketle } from '../tipler/tp-sl-tur';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import { dersOynanirMi } from '../bicim';
import type { Sonuc, TrainHatasi } from '../servis';
import type { KalipBaglami } from '../kalip/kayit';
import type { P11OnizlemeDto } from '../sozlesme/sunucu';
import type { DersDetay, HamNesne, Sefer, Tur } from '../tipler';

/** Her alt süreç (git · python) süre sınırlı: takılırsa öldürülür ve sınav kırmızı biter — kilit rehin kalmaz (11-13 20:4x olayı). */
const ALT_SUREC_SINIRI_MS = 120_000;
const spawnSync = (k: string, a: readonly string[], o: SpawnSyncOptions = {}) => {
  const r = spawnSyncHam(k, a, { stdio: o.input === undefined ? ['ignore', 'pipe', 'pipe'] : 'pipe', ...o, timeout: ALT_SUREC_SINIRI_MS, killSignal: 'SIGKILL' });
  if (r.error && (r.error as NodeJS.ErrnoException).code === 'ETIMEDOUT') throw new Error(`alt süreç ${ALT_SUREC_SINIRI_MS} ms'de bitmedi: ${k} ${a.slice(0, 3).join(' ')}`);
  return r as ReturnType<typeof spawnSyncHam> & { stdout: string; stderr: string };
};
const D = path.resolve(__dirname, '..');
const KOK = path.resolve(D, '../../../..');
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

type Fikstur = {
  durum: string; constants: Record<string, { deger: unknown }>; onizleme1m: P11OnizlemeDto; onizleme15m: P11OnizlemeDto;
  onizlemeCanliYok: P11OnizlemeDto; onizlemeAtrYok: P11OnizlemeDto; acikTur: Tur; ara: HamNesne; bitti: HamNesne;
};
const FX: Fikstur = JSON.parse(fs.readFileSync(path.join(KOK, 'karne/train-r11/fikstur.json'), 'utf8'));
const serverDersi = (): { durum: string; sabitler: Record<string, { deger: unknown }> } => JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p11.json')!);
const kurulum = (): P11Kurulum => {
  const k = kipSec(FX.constants);
  if (k?.tur !== 'p11') throw new Error('fikstür sabitleri P11 kipi değil');
  return k.kurulum;
};

// ── K1 · karne = iOS kâhini ───────────────────────────────────────────────

type KahinCevabi = { K: Record<string, Record<string, unknown>>; TR: Record<string, Record<string, unknown>>; HEDEF: number; SURE: string };
const kahin = (karneler: Array<{ ad: string; durum: string; karne: HamNesne }>, acik: HamNesne | null): KahinCevabi => {
  const src = git(IOS, 'tools/numbers/sk_p11_karne_guard.py')!;
  const blok = src.slice(src.indexOf('HEDEF = 10'), src.indexOf('\ndef yol('));
  // Çoğul tablo ortak yardımcıyla açılır (`cogul_okuyucu` C1/C2): kâhinin `cogul[anahtar][one|other]` girdisi.
  const strings = 'CryptoHighway/Localization/en.lproj/Localizable.strings';
  const sd = git(IOS, cogulYolu(strings));
  const cogul = { 'sk.train.p11.kalan': { one: cogulMetinleri(sd, { kategori: 'one' })['sk.train.p11.kalan'], other: cogulMetinleri(sd)['sk.train.p11.kalan'] } };
  const girdi = JSON.stringify({ strings: git(IOS, strings), cogul, karneler, acik });
  const py = [
    'from __future__ import annotations',
    'import json, os, plistlib, re, sys',
    'from decimal import ROUND_HALF_UP, Decimal',
    'from pathlib import Path',
    blok,
    'G = json.loads(sys.stdin.read())',
    'en = dict(re.findall(r\'^"([^"]+)"\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)";\', G["strings"], re.M))',
    'cogul = G["cogul"]',
    'K = {x["ad"]: kahin(x["karne"], G["acik"] if x["durum"] == "ACIK" else None, en, cogul) for x in G["karneler"]}',
    'print(json.dumps({"K": K, "TR": TR_ELLE, "HEDEF": HEDEF, "SURE": SURE}, ensure_ascii=False))',
  ].join('\n');
  const r = spawnSync('python3', ['-I', '-c', py], { encoding: 'utf8', input: girdi, maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};
type IosFikstur = { acikGorunur: HamNesne; durumlar: Array<{ ad: string; durum: string; karne: HamNesne }> };
const iosFikstur = (): IosFikstur => JSON.parse(git(IOS, 'tools/numbers/sk_p11_karne_fikstur.json')!);
const SURE_MS = 3_720_000; // kâhinin SURE'si: şimdi = giriş + 1:02:00
const rnKanon = (karne: HamNesne, durum: string, acikG: HamNesne | null, hedef: number) => {
  const acik = durum === 'ACIK' && acikG ? { iv: acikG.iv as string, ucretOrani: acikG.ucretOrani as number, girisMs: acikG.girisMs as number } : null;
  const k = S.kare4(karne, { hedef, acik, ucretOrani: 0.001, simdiMs: (acikG?.girisMs as number) + SURE_MS });
  const b = S.bekleme({ seferAcik: durum === 'ACIK', karne, bitenTur: typeof karne.n === 'number' ? karne.n : 0, hedef });
  const ai = k.defter.findIndex(d => d.acik);
  const h = (x: S.Hucre) => [x.metin, x.rol];
  return {
    rozet: k.rozet, defter: k.defter.map(d => d.hucreler.map(h)), acikSatir: ai < 0 ? null : ai + 1, altSatir: k.altSatir,
    tp: h(k.tp), kayip: h(k.kayip), brut: h(k.brut), ucretEtiketi: k.ucretEtiketi, ucret: h(k.ucret), net: h(k.net),
    ort1m: h(k.ort1m), ort15m: h(k.ort15m), bekleme: b ? b.join('\n') : null,
  };
};
const yol = (o: unknown, y: string): unknown => {
  for (const p of y.match(/[^.[\]]+|\[\d+\]/g) ?? []) o = p.startsWith('[') ? (o as unknown[])[Number(p.slice(1, -1))] : (o as Record<string, unknown>)[p];
  return o;
};

describe('K1 karne = iOS sk_p11_karne_guard kâhini', () => {
  afterEach(() => dilde('en'));
  olcumlu(iosVar, 'iOS')(`6 durum EN her alan (kâhin) · TR elle tablo (iOS ${IOS.ref})`, () => {
    const f = iosFikstur();
    const { K, TR, HEDEF } = kahin(f.durumlar, f.acikGorunur);
    expect(f.durumlar.map(x => x.ad).sort()).toEqual(['ara', 'bos', 'hepsiKarda', 'tpYok', 'uzun', 'void2']);
    dilde('en');
    let alan = 0;
    for (const x of f.durumlar) {
      const rn = rnKanon(x.karne, x.durum, f.acikGorunur, HEDEF) as Record<string, unknown>;
      for (const [a, v] of Object.entries(K[x.ad])) { alan++; expect([x.ad, a, rn[a]]).toEqual([x.ad, a, v]); }
      expect((rn.defter as unknown[]).length).toBe(HEDEF);
    }
    expect(alan).toBe(6 * 13);
    dilde('tr');
    for (const [ad, alanlar] of Object.entries(TR)) {
      const x = f.durumlar.find(d => d.ad === ad)!;
      const rn = rnKanon(x.karne, x.durum, f.acikGorunur, HEDEF);
      for (const [y, v] of Object.entries(alanlar)) expect([ad, y, yol(rn, y)]).toEqual([ad, y, v]);
    }
  });
  olcumlu(iosVar, 'iOS')('P11-SAF sınırları iOS kaynağının sayısı: azamiSatir · azamiSure; dev hedef, bozuk i, hedefsiz defter', () => {
    const k11 = git(IOS, 'CryptoHighway/SK/Train/SKP11Karnesi.swift')!;
    expect(k11).toMatch(new RegExp(`static let azamiSatir = ${S.AZAMI_SATIR}\\b`));
    expect(k11).toMatch(/static let azamiSure: Double = 1_000_000_000\b/);
    expect(S.AZAMI_SURE).toBe(1_000_000_000);
    expect(S.kare4({ n: 0 }, { hedef: 1e9, acik: null, ucretOrani: null, simdiMs: 0 }).defter).toHaveLength(100);
    const bz = S.kare4({ n: 'x', turlar: [{ i: 1, iv: '7x', res: 'BE', stopYuzde: 'a' }, { i: 1e12 }, { i: 2.5 }] }, { hedef: 10, acik: { iv: '1m', ucretOrani: null, girisMs: null }, ucretOrani: null, simdiMs: 0 });
    expect([bz.rozet, bz.defter.findIndex(d => d.acik) + 1, bz.ucretEtiketi, bz.tp.metin, bz.net.metin]).toEqual(['—', 2, 'FEE · —', '—', '—']);
    expect(bz.defter[0].hucreler.map(h => [h.metin, h.rol])).toEqual([['1', 'soluk'], ['7x', 'metin'], ['—', 'soluk'], ['—', 'soluk'], ['—', 'soluk'], ['—', 'soluk'], ['—', 'soluk']]);
    // hedefsiz: yalnız gelen satırlar + açık tur (n + 1)
    const hs = S.kare4({ n: 2, turlar: [{ i: 1 }, { i: 2 }] }, { hedef: null, acik: { iv: '1m', ucretOrani: 0.5, girisMs: 0 }, ucretOrani: null, simdiMs: 0 });
    expect([hs.defter.length, hs.defter.findIndex(d => d.acik) + 1]).toEqual([3, 3]);
    expect([S.acikSirasi(4, 4, 10), S.acikSirasi(null, 3, 10), S.acikSirasi(10, 10, 10), S.acikSirasi(9, 9, 10), S.acikSirasi(1e12, 0, null)]).toEqual([5, 4, null, 10, 1]);
    expect([S.acikGecen(0, 1e15), S.acikGecen(5000, 0), S.acikGecen(0, 12_900)]).toEqual([1_000_000_000, 0, 12]);
    // açık satır sunucunun n'inden (VOID sıra harcar, satır harcamaz): n = 4 iken gelen kapanış 3 olsa da açık satır 5.
    const n4 = S.kare4({ n: 4, turlar: [{ i: 1 }, { i: 2 }, { i: 3 }] }, { hedef: 10, acik: { iv: '1m', ucretOrani: null, girisMs: null }, ucretOrani: null, simdiMs: 0 });
    expect(n4.defter.findIndex(d => d.acik) + 1).toBe(5);
    // ortalama sayısız (n1m 0) «—»; bekleme yalnız sefer sürerken.
    expect(S.kare4({ n: 2, ort1m: 0.5, n1m: 0, ort15m: 0.4, n15m: 2 }, { hedef: 10, acik: null, ucretOrani: null, simdiMs: 0 }).ort1m).toEqual(S.BOS_HUCRE);
    expect(S.bekleme({ seferAcik: false, karne: {}, bitenTur: 3, hedef: 10 })).toBeNull();
    expect(S.bekleme({ seferAcik: true, karne: { cumle: [{}] }, bitenTur: 3, hedef: 10 })).toBeNull();
    expect(S.bekleme({ seferAcik: true, karne: {}, bitenTur: 3, hedef: null })).toBeNull();
  });
  it('X198 (bilinçli sapma): sente yuvarlanan ücret «$0.00» basar ve zarar rengi ALMAZ; gerçek ücret zarar', () => {
    dilde('en');
    expect(S.ucretHucresi(0.3)).toEqual({ metin: '$0.00', rol: 'soluk' }); // X198: sente sıfır soluk (iOS be8f5cad)
    expect(S.ucretHucresi(30922)).toEqual({ metin: '-$309.22', rol: 'zarar' });
    expect(S.ucretHucresi(0)).toEqual({ metin: '$0.00', rol: 'soluk' });
    expect(S.paraHucresi(-0.4)).toEqual({ metin: '$0.00', rol: 'soluk' });
    expect(S.paraHucresi(-6602)).toEqual({ metin: '-$66.02', rol: 'zarar' });
  });
});

// ── K2 · kip yalnız sabitlerden ───────────────────────────────────────────

describe('K2 kip yalnız sabitlerden (iOS sk_tpsl_kip_yok_p11 eşi)', () => {
  olcumlu(serverVar && iosVar, 'Server + iOS')('Server p11.json: adlar = iOS sabit listesi · P11 kipi · ızgara = önizlemenin kaydırıcısı · denetimli → oynanmaz', () => {
    const ders = serverDersi();
    const adlar = git(IOS, 'tools/numbers/sk_p11_sabit_adlari.txt')!.split('\n').map(x => x.trim()).filter(x => x && !x.startsWith('#'));
    expect(Object.keys(ders.sabitler).sort()).toEqual([...adlar].sort());
    expect(ders.durum).toBe('denetimli');
    const k = kipSec(ders.sabitler);
    expect(k?.tur).toBe('p11');
    const kur = (k as { kurulum: P11Kurulum }).kurulum;
    const kd = FX.onizleme1m.kaydirici;
    expect([kur.stop.degerler[0], kur.stop.degerler[kur.stop.degerler.length - 1], kur.stop.adim, kur.stop.degerler[kur.stop.varsayilan]]).toEqual([kd.min, kd.max, kd.adim, kd.varsayilan]);
    expect(kur.stop.degerler).toEqual(FX.onizleme1m.secenekler!.sl.map(x => x.kat));
    expect([kur.araliklar, kur.varsayilanIv, kur.tpKat]).toEqual([['1m', '15m'], '15m', 2]);
    for (const a of ['TP_SL_MIN', 'TP_SL_MAX', 'TP_SL_ADIM', 'FLAG_MS', 'SL_ATR', 'ELLE_KAPANIS']) expect([a, a in ders.sabitler]).toEqual([a, false]);
    expect(tpSlOynanirMi(ders.sabitler)).toBe(false);
    expect(dersOynanirMi({ id: 'P11', kalip: 'tp-sl-tur', sabitler: ders.sabitler })).toBe(false);
    expect([...RN_OYNANAN_KIPLER]).toEqual(['p01', 'p05']);
  });
  olcumlu(serverVar, 'Server')('ayırt edici ad düşerse P11 seçilmez (eski build P11\'i başka kiple çizmez)', () => {
    const s = serverDersi().sabitler;
    for (const a of ['STOP_MIN', 'STOP_MAX', 'STOP_ADIM', 'TP_KAT', 'IVLER']) {
      const eksik = Object.fromEntries(Object.entries(s).filter(([ad]) => ad !== a));
      expect([a, kipSec(eksik)?.tur ?? null]).toEqual([a, null]);
    }
    expect(kipSec({ ...s, IVLER: { deger: '2x,7y' } })).toBeNull(); // grafiğin tanımadığı mum yok
    expect((kipSec({ ...s, IV: { deger: '4h' } }) as { kurulum: P11Kurulum }).kurulum.varsayilanIv).toBe('1m');
  });
  it('kip seçici P11 kipini KalipP11\'e verir (iskelet satırı değil)', async () => {
    dilde('en');
    const { baglam } = baglamKur({});
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<KalipTpSlTur baglam={baglam} />); });
    expect(r.root.findAll(n => n.props.testID === 'kalip-p11').length).toBeGreaterThan(0);
    expect(r.root.findAll(n => n.props.testID === 'train-kalip-iskelet')).toHaveLength(0);
    await act(async () => { r.unmount(); });
  });
});

// ── K3 · Server çivileri ───────────────────────────────────────────────────

describe('K3 Server', () => {
  olcumlu(serverVar, 'Server')(`START gövdesi = P11OyuncuGovdesiSemasi {iv, slAtr} (Server ${SERVER.ref})`, () => {
    const src = git(SERVER, 'src/features/sk-train/kalip/tp-sl-tur.ts')!;
    expect(src).toMatch(/export const P11OyuncuGovdesiSemasi = z\.object\(\{ iv: z\.string\(\), slAtr: sonlu \}\)\.strict\(\)/);
    expect(src).toMatch(/export function p11GovdeCoz\(s: DersSabitleri, govde: unknown\): \{ iv: string; slAtr: number \}/);
  });
  olcumlu(serverVar, 'Server')('fikstür sabitleri = Server dersi; önizlemeler üretilmiş okuyucudan geçer; bozuk şekil düşer', () => {
    expect(FX.constants).toEqual(serverDersi().sabitler);
    expect(FX.durum).toBe(serverDersi().durum);
    for (const o of [FX.onizleme1m, FX.onizleme15m, FX.onizlemeCanliYok, FX.onizlemeAtrYok]) expect(onizlemeEtiketle('P11', o)?.ders).toBe('P11');
    expect(onizlemeEtiketle('P11', { ...FX.onizleme1m, plan: { ...FX.onizleme1m.plan, ucretOrani: 'x' } })).toBeNull();
    expect(onizlemeEtiketle('P01', FX.onizleme1m)).toBeNull();
  });
  olcumlu(iosVar, 'iOS')('Server\'ın kendi ara karnesi (tpSlEki.karne) = iOS fikstürünün `ara` vakası → K1 kâhini sunucu çıktısını da kapsar', () => {
    const ara = iosFikstur().durumlar.find(d => d.ad === 'ara')!.karne;
    expect(FX.ara).toEqual(ara);
    const { K } = kahin([{ ad: 'bitti', durum: 'BITTI', karne: FX.bitti }], null);
    dilde('en');
    const rn = rnKanon(FX.bitti, 'BITTI', null, 10) as Record<string, unknown>;
    for (const [a, v] of Object.entries(K.bitti)) expect([a, rn[a]]).toEqual([a, v]);
  });
});

// ── K4 · saf satırlar EN + TR ──────────────────────────────────────────────

describe('K4 saf satırlar', () => {
  afterEach(() => dilde('en'));
  it('önizleme kare 2 (Server p11Onizleme, 15m · 1 ATR): EN + TR', () => {
    dilde('en');
    const o = FX.onizleme15m;
    const s = S.onizlemeSatirlari(o, o);
    expect(s).toEqual({
      ucretR: { metin: '40%', rol: 'amber' }, ucretOrani: o.plan!.ucretOrani,
      tp: { metin: '$80,831.99 · +$78.55', rol: 'veri' }, sl: { metin: '$80,122.45 · -$100.00', rol: 'zarar' },
      ucret: '$40.42', esik: { metin: '$80.44 · 0.34x ATR', rol: 'metin' }, cevrimdisi: false,
    });
    dilde('tr');
    const t = S.onizlemeSatirlari(o, o);
    expect([t.ucretR.metin, t.tp.metin, t.sl.metin, t.ucret, t.esik.metin]).toEqual(['%40', '$80.831,99 · +$78,55', '$80.122,45 · -$100,00', '$40,42', '$80,44 · 0,34x ATR']);
  });
  it('1m önizleme: TP netinde eksi (ücret R\'yi yer) · OFFLINE satırı yalnız son cevapta canlı yokken · cevap yoksa «—»', () => {
    dilde('en');
    const s = S.onizlemeSatirlari(FX.onizleme1m, FX.onizleme1m);
    expect([s.ucretR.metin, s.tp, s.esik.metin]).toEqual(['89%', { metin: '$80,400.06 · -$66.02', rol: 'zarar' }, '$80.44 · 3.91x ATR']);
    const c = S.onizlemeSatirlari(null, FX.onizlemeCanliYok);
    expect([c.cevrimdisi, c.ucretR.metin, c.tp, c.ucret, c.esik]).toEqual([true, '—', S.BOS_HUCRE, null, S.BOS_HUCRE]);
    expect(S.onizlemeSatirlari(null, null).cevrimdisi).toBe(false);
  });
  it('«aynı ücret» satırları: sunucunun dört satırı EN + TR; yoksa null', () => {
    dilde('en');
    expect(S.ayniUcretSatirlari(FX.onizleme1m.ayniUcret)).toEqual([
      { mum: '1M · 1x ATR', stop: '0.03%', ucretR: '89%', tpNet: { metin: '-$66.02', rol: 'zarar' } },
      { mum: '1M · 3x ATR', stop: '0.08%', ucretR: '72%', tpNet: { metin: '-$16.89', rol: 'zarar' } },
      { mum: '15M · 1x ATR', stop: '0.29%', ucretR: '40%', tpNet: { metin: '+$78.55', rol: 'veri' } },
      { mum: '15M · 3x ATR', stop: '0.88%', ucretR: '18%', tpNet: { metin: '+$144.55', rol: 'veri' } },
    ]);
    dilde('tr');
    expect(S.ayniUcretSatirlari(FX.onizleme1m.ayniUcret)![2]).toEqual({ mum: '15DK · 1x ATR', stop: '%0,29', ucretR: '%40', tpNet: { metin: '+$78,55', rol: 'veri' } });
    expect(S.ayniUcretSatirlari(null)).toBeNull();
    expect(S.p11MumAdi('4h')).toBe('—');
  });
  it('bilet kare 3 (Server dolum fikstürünün açık turu): EN + TR, BREAK-EVEN yok', () => {
    dilde('en');
    const tur = FX.acikTur;
    const g = onizlemeEtiketle('P11', FX.onizleme1m) && (tur.gorunurDurum as never);
    const b = S.biletSatirlari(tur, g);
    expect(b).toEqual({
      mumStop: '1M · 0.5x ATR', giris: '$80,358.96', tp: '$80,393.24', sl: '$80,341.82', buyukluk: '0.562306',
      ucretR: { metin: '90%', rol: 'amber' }, ucretOrani: (tur.gorunurDurum as HamNesne).ucretOrani,
      odul: { metin: '-$71.12', rol: 'zarar' }, risk: { metin: '-$100.00', rol: 'zarar' }, ucret: '$45.19',
    });
    expect(Object.keys(b).some(k => /basa/i.test(k))).toBe(false);
    dilde('tr');
    const t = S.biletSatirlari(tur, g);
    expect([t.mumStop, t.giris, t.buyukluk, t.ucretR.metin, t.odul.metin, t.ucret]).toEqual(['1DK · 0,5x ATR', '$80.358,96', '0,562306', '%90', '-$71,12', '$45,19']);
    expect(S.biletSatirlari({ karar: {}, dolumlar: [] }, null)).toMatchObject({ mumStop: '— · —', giris: '—', buyukluk: '—', ucret: null, odul: S.BOS_HUCRE });
  });
  it('seçim · geçerli cevap · tuş hâli · VOID · LOADING sözü', () => {
    const k = kurulum();
    expect(S.p11Secim({ suren: null, iv: null, stopSira: null, varsayilanIv: k.varsayilanIv, stop: k.stop })).toEqual({ iv: '15m', slAtr: 1 });
    expect(S.p11Secim({ suren: null, iv: '1m', stopSira: 0, varsayilanIv: '15m', stop: k.stop })).toEqual({ iv: '1m', slAtr: 0.5 });
    expect(S.p11Secim({ suren: { iv: '1m', slAtr: 0.5 }, iv: '15m', stopSira: 3, varsayilanIv: '15m', stop: k.stop })).toEqual({ iv: '1m', slAtr: 0.5 });
    expect(S.p11Secim({ suren: { iv: null, slAtr: null }, iv: null, stopSira: null, varsayilanIv: '15m', stop: k.stop })).toBeNull();
    expect(S.p11Gecerli(FX.onizleme1m, { iv: '1m', slAtr: 1 }, 0.25)).toBe(FX.onizleme1m);
    expect(S.p11Gecerli(FX.onizleme1m, { iv: '15m', slAtr: 1 }, 0.25)).toBeNull();
    expect(S.p11Gecerli(FX.onizleme1m, { iv: '1m', slAtr: 1.25 }, 0.25)).toBeNull();
    expect([
      S.p11OnizlemeHali(FX.onizleme15m, FX.onizleme15m, null), S.p11OnizlemeHali(FX.onizlemeCanliYok, FX.onizlemeCanliYok, null),
      S.p11OnizlemeHali(FX.onizlemeAtrYok, FX.onizlemeAtrYok, null), S.p11OnizlemeHali(null, FX.onizlemeCanliYok, null),
      S.p11OnizlemeHali(null, FX.onizleme1m, null), S.p11OnizlemeHali(null, null, 'sinirli'), S.p11OnizlemeHali(null, null, 'hesapGerekli'),
      S.p11OnizlemeHali(null, null, 'ulasilamadi'), S.p11OnizlemeHali({ ...FX.onizleme15m, atr: null }, null, null),
    ]).toEqual(['canli', 'fiyatYok', 'bekleniyor', 'fiyatYok', 'bekleniyor', 'sinirli', 'kalici', 'ulasilamadi', 'bekleniyor']);
    const tur = (sira: number, durum: Tur['durum']) => ({ kalip: 'tp-sl-tur' as const, durum, sira });
    expect(S.sonVoid([tur(1, 'KAPANDI'), tur(2, 'VOID')])).toBe(2);
    expect(S.sonVoid([tur(2, 'VOID'), tur(3, 'KAPANDI')])).toBeNull();
    expect(S.sonVoid([tur(2, 'VOID'), tur(3, 'ACIK')])).toBe(2);
    dilde('en');
    expect([S.p11TusMetni({ tur: 'baglaniyor' }), S.p11TusMetni({ tur: 'baslat', sira: 3 }), S.p11TusMetni({ tur: 'cevrimdisi' })]).toEqual(['LOADING', 'START ROUND 3', 'OFFLINE']);
    dilde('tr');
    expect(S.p11TusMetni({ tur: 'baglaniyor' })).toBe('YÜKLENİYOR');
    dilde('en');
  });
});

// ── K5 · görünüm ───────────────────────────────────────────────────────────

const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P11', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: 10, bitenTur: 0, acildi: 'x', bitti: null, turlar: [], karne: null, siradakiTur: null, ...o,
});
const turOf = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'tp-sl-tur', durum: 'KAPANDI', sembol: 'BTCUSDT', aralik: '1s', acilisMumMs: null, kapanisMumMs: null,
  karar: { iv: '1m', slAtr: 1 }, sonuc: null, netP1x: -7112, ucretP1x: 9040, oyuncuKarari: true, kararAni: null, kapatan: null, sinyalId: null,
  olusturuldu: 'x', kapandi: null, dolumlar: [], gorunurDurum: null, ...o,
});
type Sorgu = { iv: string; slAtr: number };
const cevap = (q: Sorgu): Sonuc<unknown> => ({ veri: { ...(q.iv === '1m' ? FX.onizleme1m : FX.onizleme15m), slAtr: q.slAtr } });
const baglamKur = (o: { sefer?: Sefer; etkin?: boolean; onizleme?: (q: Sorgu) => Promise<Sonuc<unknown>> }) => {
  const ders = { id: 'P11', kalip: 'tp-sl-tur', sabitler: FX.constants, sonucCumleleri: {} } as unknown as DersDetay;
  const sorgular: Sorgu[] = [];
  const turAc = jest.fn(async () => null);
  const baglam: KalipBaglami = {
    ders, sefer: o.sefer ?? seferOf(), tur: null, turAc, kararVer: async () => null, okumaHatasi: null, yenidenSor: () => undefined,
    etkin: o.etkin ?? true, gorunurDurum: null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown, sorgu: Sorgu) => {
      sorgular.push(sorgu);
      const s = await (o.onizleme ?? (async (q: Sorgu) => cevap(q)))(sorgu);
      if (s.hata) return s;
      const v = coz(s.veri);
      return v === null ? { hata: { tur: 'ulasilamadi' } } : { veri: v };
    }) as KalipBaglami['onizleme'],
  };
  return { baglam, sorgular, turAc };
};
const kur = async (o: Parameters<typeof baglamKur>[0]) => {
  const b = baglamKur(o);
  mockGrafik.p = [];
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipP11 baglam={b.baglam} kurulum={kurulum()} />); });
  await act(async () => { await Promise.resolve(); });
  return { r, ...b };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length > 0;
const sonGrafik = () => mockGrafik.p[mockGrafik.p.length - 1] as { sembol: string; aralik: unknown; cizgiler: Array<{ id: string; fiyat: number }> };
const tus = (r: ReactTestRenderer.ReactTestRenderer) => r.root.findByProps({ testID: 'p11-tus' });

describe('K5 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers(); dilde('en'); });
  afterEach(() => { jest.useRealTimers(); dilde('en'); });
  it('tur öncesi: varsayılan 15m · 1x sorar; satırlar + «aynı ücret»; çizgi yok; grafik taban sembol ve 15m; START ROUND 1', async () => {
    const { r, sorgular } = await kur({});
    expect(sorgular).toEqual([{ iv: '15m', slAtr: 1 }]);
    const m = metin(r);
    for (const x of ['40%', '$80,831.99 · +$78.55', 'FEE · $40.42', '$80.44 · 0.34x ATR', '15M · 3x ATR', '+$144.55', 'START ROUND 1', 'TP = 2R']) expect([x, m.includes(x)]).toEqual([x, true]);
    const g = sonGrafik();
    expect([g.sembol, g.cizgiler]).toEqual(['BTC', []]);
    expect(g.aralik).toEqual(expect.anything());
    expect(tus(r).props.acik).toBe(true);
    await act(async () => { r.unmount(); });
  });
  it('mum düğmesi ve stop adımı hemen yeni istek; cevap gelene dek eski sayı yok («—»), sonra 5 sn ritim', async () => {
    const { r, sorgular } = await kur({});
    await act(async () => { r.root.findByProps({ testID: 'p11-mum-secici-1m' }).props.onPress(); });
    await act(async () => { await Promise.resolve(); });
    expect(sorgular[sorgular.length - 1]).toEqual({ iv: '1m', slAtr: 1 });
    expect(metin(r)).toContain('$80,400.06 · -$66.02');
    await act(async () => { r.root.findByProps({ testID: 'p11-stop-arti' }).props.basildi(); });
    expect(sorgular[sorgular.length - 1]).toEqual({ iv: '1m', slAtr: 1.25 });
    const n = sorgular.length;
    await act(async () => { await jest.advanceTimersByTimeAsync(4900); });
    expect(sorgular).toHaveLength(n);
    await act(async () => { await jest.advanceTimersByTimeAsync(200); });
    expect(sorgular).toHaveLength(n + 1);
    await act(async () => { r.unmount(); });
  });
  it('seçim değişip cevap gelmeden: eski seçimin sayısı çizilmez, tuş LOADING', async () => {
    let bekleyen: ((s: Sonuc<unknown>) => void) | null = null;
    let ilk = true;
    const { r } = await kur({ onizleme: q => {
      if (ilk) { ilk = false; return Promise.resolve(cevap(q)); }
      return new Promise(c => { bekleyen = c; });
    } });
    expect(metin(r)).toContain('$80,831.99');
    await act(async () => { r.root.findByProps({ testID: 'p11-stop-arti' }).props.basildi(); });
    expect(metin(r)).not.toContain('$80,831.99');
    expect(tus(r).props.etiket).toBe('LOADING');
    expect(tus(r).props.acik).toBe(false);
    await act(async () => { bekleyen!(cevap({ iv: '15m', slAtr: 1.25 })); await Promise.resolve(); });
    expect(tus(r).props.etiket).toBe('START ROUND 1');
    await act(async () => { r.unmount(); });
  });
  it('429 son cevabı tutar (START açık); ağ hatası sayıyı düşürür (OFFLINE); hesap → kalıcı, durur; canlı yok → OFFLINE satırı', async () => {
    let n = 0;
    const a = await kur({ onizleme: async q => (n++ === 0 ? cevap(q) : { hata: { tur: 'sinirli' } as TrainHatasi }) });
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect([n, metin(a.r).includes('$80,831.99'), tus(a.r).props.acik]).toEqual([2, true, true]);
    await act(async () => { a.r.unmount(); });
    n = 0;
    const b = await kur({ onizleme: async q => (n++ === 0 ? cevap(q) : { hata: { tur: 'ulasilamadi' } as TrainHatasi }) });
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect([metin(b.r).includes('$80,831.99'), tus(b.r).props.etiket, var_(b.r, 'p11-onizleme-hata')]).toEqual([false, 'OFFLINE', true]);
    await act(async () => { b.r.unmount(); });
    const c = await kur({ onizleme: async () => ({ hata: { tur: 'hesapGerekli' } as TrainHatasi }) });
    await act(async () => { await jest.advanceTimersByTimeAsync(60_000); });
    expect([c.sorgular.length, tus(c.r).props.acik]).toEqual([1, false]);
    await act(async () => { c.r.unmount(); });
    const d = await kur({ onizleme: async q => ({ veri: { ...FX.onizlemeCanliYok, iv: q.iv, slAtr: q.slAtr } }) });
    expect([var_(d.r, 'p11-cevrimdisi'), tus(d.r).props.etiket]).toEqual([true, 'OFFLINE']);
    await act(async () => { d.r.unmount(); });
  });
  it('etkin değilken (arkada / odak dışı) ya da sefer kapalıyken önizleme sorulmaz', async () => {
    const a = await kur({ etkin: false });
    await act(async () => { await jest.advanceTimersByTimeAsync(60_000); });
    expect(a.sorgular).toHaveLength(0);
    await act(async () => { a.r.unmount(); });
    const b = await kur({ sefer: seferOf({ durum: 'BITTI' }) });
    expect(b.sorgular).toHaveLength(0);
    await act(async () => { b.r.unmount(); });
  });
  it('START gövdesi {iv, slAtr} — TP ve ATR yok', async () => {
    const { r, turAc } = await kur({});
    await act(async () => { r.root.findByProps({ testID: 'p11-mum-secici-1m' }).props.onPress(); });
    await act(async () => { r.root.findByProps({ testID: 'p11-stop-eksi' }).props.basildi(); });
    await act(async () => { await Promise.resolve(); });
    await act(async () => { tus(r).props.basildi(); });
    expect(turAc).toHaveBeenCalledWith({ iv: '1m', slAtr: 0.75 });
    await act(async () => { r.unmount(); });
  });
  it('açık tur: bilet donuk, mum kilitli, stop adımı yok, çizgiler gorunurDurum\'dan, önizleme turun seçimiyle sürer; ROUND OPEN', async () => {
    const acik = { ...FX.acikTur, gorunurDurum: { ...(FX.acikTur.gorunurDurum as HamNesne), girisMs: Date.now() - 65_000 } } as Tur;
    // Sunucunun yankısı turun stop'u değil (slAtr 1): bilet donuk, «aynı ücret» yine ham cevaptan (iOS `p11Onizleme`).
    const { r, sorgular } = await kur({ sefer: seferOf({ turlar: [acik] }), onizleme: async () => ({ veri: FX.onizleme1m }) });
    expect(sorgular[0]).toEqual({ iv: '1m', slAtr: 0.5 });
    expect(var_(r, 'p11-bilet')).toBe(true);
    expect(var_(r, 'p11-stop')).toBe(false);
    const m = metin(r);
    for (const x of ['1M · 0.5x ATR', '$80,393.24', '-$71.12', 'FEE · $45.19', 'Locked. Only price closes this round.']) expect([x, m.includes(x)]).toEqual([x, true]);
    expect(r.root.findByProps({ testID: 'p11-mum-secici-15m' }).props.disabled).toBe(true);
    expect(sonGrafik().cizgiler.map(c => [c.id, c.fiyat])).toEqual([['train.entry', 80358.96], ['train.tp', 80393.23669538925], ['train.sl', 80341.82165230539]]);
    expect(tus(r).props.etiket).toMatch(/^ROUND 1 OPEN · 1:0[5-6]$/);
    expect(var_(r, 'p11-ayni-ucret-satir')).toBe(true); // «aynı ücret» süren turda canlı
    await act(async () => { r.unmount(); });
  });
  it('son biten tur VOID → tek satır; TR görünüm baytları', async () => {
    const a = await kur({ sefer: seferOf({ bitenTur: 1, turlar: [turOf({ sira: 1, durum: 'KAPANDI' }), turOf({ id: 't2', sira: 2, durum: 'VOID', netP1x: null })] }) });
    expect(metin(a.r)).toContain('Round 2 void: the missed trades could not be read.');
    await act(async () => { a.r.unmount(); });
    dilde('tr');
    const b = await kur({});
    const m = metin(b.r);
    for (const x of ['MUM', '15DK', 'STOP MESAFESİ', 'ÜCRET ÷ R', '%40', 'TUR 1 BAŞLAT', 'AYNI ÜCRET, BAŞKA STOP MESAFELERİ']) expect([x, m.includes(x)]).toEqual([x, true]);
    await act(async () => { b.r.unmount(); });
  });
  it('p11Cizgileri: tur öncesi boş · görünür durum okunmazsa dolum fiyatı · BIRAK fazı çizgisiz', () => {
    expect(p11Cizgileri({ surenVar: false, gorunur: null, dolumFiyati: 1 })).toEqual([]);
    expect(p11Cizgileri({ surenVar: true, gorunur: null, dolumFiyati: 7 }).map(c => [c.id, c.fiyat])).toEqual([['train.entry', 7]]);
    expect(p11Cizgileri({ surenVar: true, gorunur: { faz: 'birak', giris: 1, tp: 2, sl: 0 } as never, dolumFiyati: null })).toEqual([]);
  });
  it('karne bölümü: kayıtta P11; ara karne (4 kapanan + 1 VOID) + açık tur → defter 10 satır, açık satır n + 1 = 5. (sira değil), bekleme satırı; TR', async () => {
    expect(KALIP_KARNELERI.P11).not.toBeNull();
    const Bolum = KALIP_KARNELERI.P11!;
    const acik = { ...FX.acikTur, sira: 6, gorunurDurum: { ...(FX.acikTur.gorunurDurum as HamNesne), girisMs: Date.now() - 3_720_000 } } as Tur;
    const sefer = seferOf({ bitenTur: 4, turlar: [acik], karne: FX.ara });
    const ders = { id: 'P11', kalip: 'tp-sl-tur', sabitler: FX.constants, sonucCumleleri: {} } as never;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<Bolum ders={ders} sefer={sefer} karne={FX.ara} />); });
    const satir = r.root.findAll(n => typeof n.type === 'string' && (n.props.testID === 'p11-defter-satir' || n.props.testID === 'p11-defter-acik'));
    expect(satir).toHaveLength(10);
    const acikSatir = r.root.findAll(n => typeof n.type === 'string' && n.props.testID === 'p11-defter-acik')[0];
    expect(acikSatir.props.accessibilityLabel).toBe('5 1M — 90% … OPEN 1:02:00');
    const m = metin(r);
    for (const x of ['4 / 10', '6 rounds left. The ledger keeps your rounds across days. VOID: 1', 'FEE · 0.1%', 'Round ledger']) expect([x, m.includes(x)]).toEqual([x, true]);
    await act(async () => { r.unmount(); });
    dilde('tr');
    await act(async () => { r = ReactTestRenderer.create(<Bolum ders={ders} sefer={sefer} karne={FX.ara} />); });
    expect(metin(r)).toContain('ÜCRET · %0,1');
    await act(async () => { r.unmount(); });
  });
});

// ── K6 · iOS kaynak çivileri ───────────────────────────────────────────────

describe('K6 iOS kaynak çivileri', () => {
  olcumlu(iosVar, 'iOS')('P11 dil anahtarları: iOS P11 bölümü + SKP11Karnesi ⊆ RN P11 dosyaları; RN fazlası yok', () => {
    const tpsl = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipTpSlTur.swift')!;
    const bolum = tpsl.slice(tpsl.indexOf('// MARK: - P11 · mum + stop seçimi'), tpsl.indexOf('// MARK: - P12 · elle kapatma'))
      + tpsl.slice(tpsl.indexOf('static func p11MumAdi'), tpsl.indexOf('private static func oranMetni'));
    const k11 = git(IOS, 'CryptoHighway/SK/Train/SKP11Karnesi.swift')!;
    const ios = new Set([...`${bolum}\n${k11}`.matchAll(/"(sk\.train\.p11\.[A-Za-z0-9.]+)"/g)].map(m => m[1]));
    const rnSrc = ['P11.tsx', 'P11Parcalar.tsx'].map(f => fs.readFileSync(path.join(D, 'kalip/tpSlTur', f), 'utf8')).join('\n');
    const rn = new Set([...rnSrc.matchAll(/'(sk\.train\.p11\.[A-Za-z0-9.]+)'/g)].map(m => m[1]));
    // iOS'un P11 karnesindeki defter dolu sözü RN'de yok: defter hedefle sınırlı ve iOS onu yalnız hedefsiz eski seferde basar.
    expect([...ios].filter(k => !rn.has(k)).sort()).toEqual([]);
    expect([...rn].filter(k => !ios.has(k)).sort()).toEqual([]);
  });
  olcumlu(iosVar, 'iOS')('tablo sütunları iOS: «aynı ücret» [—, 52, 80, 72] · defter [16, 28, 50, 40, 22, —, —], sağa 2·3·5·6', () => {
    const tpsl = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipTpSlTur.swift')!;
    expect(tpsl).toMatch(/let w: CGFloat\? = \[nil, 52, 80, 72\]\[i\]/);
    const k11 = git(IOS, 'CryptoHighway/SK/Train/SKP11Karnesi.swift')!;
    expect(k11).toMatch(/genislikler: \[CGFloat\?\] = \[16, 28, 50, 40, 22, nil, nil\]/);
    expect(k11).toMatch(/saga: Set<Int> = \[2, 3, 5, 6\]/);
    const src = fs.readFileSync(path.join(D, 'kalip/tpSlTur/P11Parcalar.tsx'), 'utf8');
    expect(src).toContain('AYNI_UCRET_GENISLIK: ReadonlyArray<number | null> = [null, 52, 80, 72]');
    expect(src).toContain('DEFTER_GENISLIK: ReadonlyArray<number | null> = [16, 28, 50, 40, 22, null, null]');
    expect(src).toContain('DEFTER_SAGA: ReadonlySet<number> = new Set([2, 3, 5, 6])');
  });
});

// ── K7 · doktrin ───────────────────────────────────────────────────────────

describe('K7 doktrin', () => {
  it('P11 dosyalarında ders adı, istek yolu, para hesabı, literal renk, toUpperCase yok', () => {
    for (const f of ['P11.tsx', 'P11Parcalar.tsx']) {
      // Sözleşmenin ders etiketi (`onizlemeEtiketle('P11', …)`, P01 emsali) kip seçimi değil; onun dışında ders adı yok.
      const src = fs.readFileSync(path.join(D, 'kalip/tpSlTur', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
        .replace("onizlemeEtiketle('P11', v)", '').replace("e.ders === 'P11'", '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|#[0-9a-fA-F]{3,8}\b|rgba?\(|toUpperCase|'P(0[1-9]|1[0-8])'/.test(src)]).toEqual([f, false]);
    }
  });
});
