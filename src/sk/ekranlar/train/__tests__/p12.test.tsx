/**
 * R-12 · P12 `tp-sl-tur/P12` «Loss mirror» (TRAIN-ESLIK dalga 2) — iOS `SKKalipTpSlTur` P12 kipi + `SKP12Parcalari` +
 * `SKP12Karnesi` ikizine ve Server'a çivili.
 *   L1 karne (ayna + defter, kare 4–5) = iOS nöbeti `sk_p12_karne_guard.py`nin KENDİ kâhini (`kahin` + `TR_ELLE`, `python3 -I`,
 *      iOS EN strings + stringsdict) iOS karne fikstürünün 11 durumunda HER alan EN + elle TR tablosu; bozuk alan · sınırlar.
 *   L2 P12A-SAF = iOS nöbeti `sk_p12_elle_guard.py` H yasasının iddiaları (açık hâl · tek kilit · karar cevabı · «sonrası»),
 *      iOS'un Server fikstürü `sk_p12a_fikstur.json` üzerinde; iddia satırları nöbetin kaynağına çivili (değişirse yeniden aktar).
 *   L3 kip yalnız sabitlerden: Server `p12.json` → P12 kipi, yasak ad eklenince P12 seçilmez; K3 `denetimli` → oynanmaz.
 *      Server gövdeleri: tur `{}` (`P12OyuncuGovdesiSemasi`), karar `{islem:'kapat'}` (`P12KapatKarariSemasi`); önizleme sorgusu boş.
 *   L4 saf satırlar EN + TR: önizleme (kare 2) · açık bilet (kare 3, dört hâl) · kapanan bilet · son tur satırı · VOID.
 *   L5 görünüm: önizleme ritmi · çizgiler · grafiğe taban sembol (X199) · START `{}` · ŞİMDİ KAPAT `{islem:'kapat'}`, 409
 *      ROUND_CLOSED satırsız, 409 MARKET_OFFLINE OFFLINE (yeni canlı anında kalkar) · TUT istek yollamaz · karne bölümü.
 *   L6 iOS kaynak çivileri: P12 dil anahtarları iOS P12 bölümü + SKP12Parcalari + SKP12Karnesi ile aynı küme; defter sütunları.
 *   L7 doktrin.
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
const mockFx = { eylem: jest.fn(), sistem: jest.fn() };
jest.mock('../../../fx/fx', () => ({ fx: { eylem: (...a: unknown[]) => mockFx.eylem(...a), sistem: (...a: unknown[]) => mockFx.sistem(...a) } }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import { cogulMetinleri, cogulYolu } from '../../../../../tools/jest/cogulMetin';
import * as S from '../kalip/tpSlTur/P12Parcalar';
import { KalipP12, p12Cizgileri, p12TusMetni } from '../kalip/tpSlTur/P12';
import { KalipTpSlTur } from '../kalip/tpSlTur';
import { kipSec, RN_OYNANAN_KIPLER, tpSlOynanirMi } from '../kalip/tpSlTur/kip';
import { onizlemeEtiketle, gorunurOku } from '../tipler/tp-sl-tur';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import { dersOynanirMi } from '../bicim';
import { farkDolar } from '../../../sayi/sayi';
import type { Sonuc, TrainHatasi } from '../servis';
import type { KalipBaglami } from '../kalip/kayit';
import type { P12OnizlemeDto, TpSlGorunurDurum } from '../sozlesme/sunucu';
import type { DersDetay, HamNesne, Sefer, Tur } from '../tipler';

/** Her alt süreç (git · python) süre sınırlı: takılırsa öldürülür ve sınav kırmızı biter — kilit rehin kalmaz (11-13 20:4x olayı). */
const ALT_SUREC_SINIRI_MS = 120_000;
const spawnSync = (k: string, a: readonly string[], o: SpawnSyncOptions = {}) => {
  const r = spawnSyncHam(k, a, { stdio: o.input === undefined ? ['ignore', 'pipe', 'pipe'] : 'pipe', ...o, timeout: ALT_SUREC_SINIRI_MS, killSignal: 'SIGKILL' });
  if (r.error && (r.error as NodeJS.ErrnoException).code === 'ETIMEDOUT') throw new Error(`alt süreç ${ALT_SUREC_SINIRI_MS} ms'de bitmedi: ${k} ${a.slice(0, 3).join(' ')}`);
  return r as ReturnType<typeof spawnSyncHam> & { stdout: string; stderr: string };
};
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

type Ad<T> = { ad: string; yanit: T };
type AFikstur = {
  onizleme: Ad<P12OnizlemeDto>[]; gorunurDurum: Ad<TpSlGorunurDurum>[]; girisDolumu: HamNesne;
  kapanan: Array<{ ad: string; tur: { durum: string; netP1x: number; ucretP1x: number; sonuc: HamNesne; dolumlar: HamNesne[] }; sonTur: HamNesne }>;
};
const AFX: AFikstur | null = iosVar ? JSON.parse(git(IOS, 'tools/numbers/sk_p12a_fikstur.json')!) : null;
const onz = (ad: string) => AFX!.onizleme.find(x => x.ad === ad)!.yanit;
const gor = (ad: string) => AFX!.gorunurDurum.find(x => x.ad === ad)!.yanit;
/** Server'ın iç dolumu (`adet` sayı, `zamanMs`) → TurDto dolumu (dize). */
const dolumOf = (d: HamNesne): Tur['dolumlar'][number] => ({ zaman: new Date(d.zamanMs as number).toISOString(), fiyat: String(d.fiyat), adet: String(d.adet), yon: d.yon as 'BUY' | 'SELL', ucretP1x: d.ucretP1x as number, kaynak: d.kaynak as string });
const serverDersi = (): { durum: string; sabitler: Record<string, { deger: unknown }> } => JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p12.json')!);

// ── L1 · karne = iOS kâhini ───────────────────────────────────────────────

type KahinCevabi = { K: Record<string, Record<string, unknown>>; TR: Record<string, Record<string, unknown>>; HEDEF: number };
type KFikstur = { acikGorunur: HamNesne; durumlar: Array<{ ad: string; durum: string; karne: HamNesne }> };
const kFikstur = (): KFikstur => JSON.parse(git(IOS, 'tools/numbers/sk_p12_karne_fikstur.json')!);
const kahin = (karneler: KFikstur['durumlar']): KahinCevabi => {
  const src = git(IOS, 'tools/numbers/sk_p12_karne_guard.py')!;
  const blok = src.slice(src.indexOf('HEDEF = 10'), src.indexOf('\ndef yol('));
  const py = [
    'from __future__ import annotations',
    'import json, os, plistlib, re, sys',
    'from decimal import ROUND_HALF_UP, Decimal',
    'from pathlib import Path',
    'TRAIN = Path("."); UYG = Path("."); BURASI = Path(".")',
    blok,
    'G = json.loads(sys.stdin.read())',
    'en = dict(re.findall(r\'^"([^"]+)"\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)";\', G["strings"], re.M))',
    'cogul = G["cogul"]',
    'K = {x["ad"]: kahin(x["karne"], x["durum"] == "ACIK", en, cogul) for x in G["karneler"]}',
    'print(json.dumps({"K": K, "TR": TR_ELLE, "HEDEF": HEDEF}, ensure_ascii=False))',
  ].join('\n');
  // Çoğul tablo ortak yardımcıyla açılır (`cogul_okuyucu` C1/C2): kâhinin `cogul[anahtar][one|other]` girdisi.
  const strings = 'CryptoHighway/Localization/en.lproj/Localizable.strings';
  const sd = git(IOS, cogulYolu(strings));
  const one = cogulMetinleri(sd, { kategori: 'one' });
  const other = cogulMetinleri(sd);
  const cogul = Object.fromEntries(['sk.train.p12.turSayisi', 'sk.train.p12.kalan', 'sk.train.p12.cumle.izleniyor'].map(a => [a, { one: one[a], other: other[a] }]));
  const girdi = JSON.stringify({ strings: git(IOS, strings), cogul, karneler });
  const r = spawnSync('python3', ['-I', '-c', py], { encoding: 'utf8', input: girdi, maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};
const SURE_MS = 3_720_000;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const rnKanon = (karne: HamNesne, durum: string, girisMs: number, hedef: number) => {
  const acik = durum === 'ACIK';
  const a = S.ayna(karne, hedef, 0.001);
  const d = S.defter(karne, { hedef, acik, girisMs, simdiMs: girisMs + SURE_MS });
  const b = S.bekleme({ seferAcik: acik, karne, bitenTur: typeof karne.n === 'number' ? karne.n : 0, hedef });
  const h = (x: S.Hucre) => [x.metin, x.rol];
  const ai = d.satirlar.findIndex(s => s.acik);
  return {
    rozet: a.rozet, tutmaKazanc: h(a.tutmaKazanc), tutmaKayip: h(a.tutmaKayip), kazancSayisi: a.kazancSayisi, kayipSayisi: a.kayipSayisi,
    cubuk: a.cubuk.map(r3), oran: h(a.oran), elle: h(a.elle), elleKazancTp: h(a.elleKazancTp), elleKayipSl: h(a.elleKayipSl), net: h(a.net),
    ucretEtiketi: a.ucretEtiketi, ucret: h(a.ucret), defter: d.satirlar.map(s => s.hucreler.map(h)), acikSatir: ai < 0 ? null : ai + 1,
    altSatir: d.altSatir, bekleme: b ? b.join('\n') : null,
  };
};
const yol = (o: unknown, y: string): unknown => {
  for (const p of y.match(/[^.[\]]+|\[\d+\]/g) ?? []) o = p.startsWith('[') ? (o as unknown[])[Number(p.slice(1, -1))] : (o as Record<string, unknown>)[p];
  return o;
};

describe('L1 karne = iOS sk_p12_karne_guard kâhini', () => {
  afterEach(() => dilde('en'));
  olcumlu(iosVar, 'iOS')(`11 durum EN her alan (kâhin) · TR elle tablo (iOS ${IOS.ref})`, () => {
    const f = kFikstur();
    const { K, TR, HEDEF } = kahin(f.durumlar);
    expect(f.durumlar).toHaveLength(11);
    const girisMs = f.acikGorunur.girisMs as number;
    dilde('en');
    let alan = 0;
    for (const x of f.durumlar) {
      const rn = rnKanon(x.karne, x.durum, girisMs, HEDEF) as Record<string, unknown>;
      for (const [a, v] of Object.entries(K[x.ad])) { alan++; expect([x.ad, a, rn[a]]).toEqual([x.ad, a, v]); }
    }
    expect(alan).toBe(11 * 17);
    dilde('tr');
    let tr = 0;
    for (const [ad, alanlar] of Object.entries(TR)) {
      const x = f.durumlar.find(d => d.ad === ad)!;
      const rn = rnKanon(x.karne, x.durum, girisMs, HEDEF);
      // `katalog[…]` öğretmen cümlesinin çoğulu (R-D `OgretmenCumlesi`, bu dilimin değil) — burada sayılmaz.
      for (const [y, v] of Object.entries(alanlar)) if (!y.startsWith('katalog')) { tr++; expect([ad, y, yol(rn, y)]).toEqual([ad, y, v]); }
    }
    expect(tr).toBeGreaterThanOrEqual(15);
  });
  it('bozuk alan · sınırlar: n metin → «—», açık satır gelen kapanış + 1; tanınmayan res/sonra «—»; dev hedef 100; kalan sunucunun', () => {
    dilde('en');
    const k = { n: 'x', turlar: [{ i: 1, res: 'BE', sureS: 'a', sonra: 'TP' }, { i: 2, res: 'HAND', sonra: 'XX' }, { i: 2.5 }, { i: 1e12 }], kalan: 3.5 };
    const a = S.ayna(k, 10, null);
    const d = S.defter(k, { hedef: 10, acik: true, girisMs: null, simdiMs: 0 });
    expect([a.rozet, a.ucretEtiketi, a.net, d.satirlar.findIndex(s => s.acik) + 1, d.altSatir]).toEqual(['—', 'FEE · —', S.BOS_HUCRE, 3, null]);
    expect(d.satirlar[0].hucreler.map(h => [h.metin, h.rol])).toEqual([['1', 'soluk'], ['—', 'soluk'], ['—', 'soluk'], ['—', 'soluk'], ['—', 'soluk']]);
    expect(d.satirlar[1].hucreler[4]).toEqual(S.BOS_HUCRE);
    expect(S.defter({ n: 0 }, { hedef: 1e9, acik: false, girisMs: null, simdiMs: 0 }).satirlar).toHaveLength(100);
    expect(S.defter({ n: 1, kalan: 1, void: 2 }, { hedef: 2, acik: false, girisMs: null, simdiMs: 0 }).altSatir).toBe('1 round left. The ledger keeps your rounds across days. VOID: 2');
    expect(S.ayna({ n: 2, hw: 0, hl: 0, w: 1.5, l: -1 }, 10, null)).toMatchObject({ cubuk: [0, 0], kazancSayisi: '—', kayipSayisi: '—' });
    // açık satır sunucunun n'inden (VOID sıra harcar): n = 4, gelen kapanış 3 → açık satır 5.
    expect(S.defter({ n: 4, turlar: [{ i: 1 }, { i: 2 }, { i: 3 }] }, { hedef: 10, acik: true, girisMs: null, simdiMs: 0 }).satirlar.findIndex(x => x.acik) + 1).toBe(5);
    // bekleme yalnız sefer sürerken, cümle yokken, hedef varken.
    expect([S.bekleme({ seferAcik: false, karne: {}, bitenTur: 3, hedef: 10 }), S.bekleme({ seferAcik: true, karne: { cumle: [{}] }, bitenTur: 3, hedef: 10 }), S.bekleme({ seferAcik: true, karne: {}, bitenTur: 3, hedef: null })]).toEqual([null, null, null]);
    // «sonrası» çözüldü ama çıkış fiyatı yok → uydurma satır yok.
    expect(S.sonTur({ i: 1, res: 'HAND', cikis: null, sonra: 'TP', sonraMs: 5 }, 1)).toEqual({ tur: 'yok' });
  });
  it('X198 (bilinçli sapma): sente yuvarlanan ücret «$0.00» zarar rengi ALMAZ', () => {
    dilde('en');
    expect(S.ucretHucresi(0.3)).toEqual({ metin: '$0.00', rol: 'soluk' }); // X198: sente sıfır soluk (iOS be8f5cad)
    expect(S.ucretHucresi(37989)).toEqual({ metin: '-$379.89', rol: 'zarar' });
  });
});

// ── L2 · P12A-SAF = iOS elle nöbetinin H iddiaları ─────────────────────────

describe('L2 P12A-SAF = iOS sk_p12_elle_guard H iddiaları', () => {
  olcumlu(iosVar, 'iOS')('açık hâl · tek kilit · karar cevabı · «sonrası» (iddialar nöbetin kaynağına çivili)', () => {
    const g = git(IOS, 'tools/numbers/sk_p12_elle_guard.py')!;
    for (const iddia of [
      "S.acikHal(kapatIstegiMs: nil, canliVar: true, beslemeCanli: false, offlineCevap: false) == .acik",
      "S.acikHal(kapatIstegiMs: 5, canliVar: true, beslemeCanli: true, offlineCevap: false) == .kapaniyor",
      "S.acikHal(kapatIstegiMs: 5, canliVar: false, beslemeCanli: true, offlineCevap: false) == .kayitOkunuyor",
      "S.acikHal(kapatIstegiMs: nil, canliVar: false, beslemeCanli: false, offlineCevap: false) == .cevrimdisi",
      "S.acikHal(kapatIstegiMs: nil, canliVar: true, beslemeCanli: true, offlineCevap: true) == .cevrimdisi",
      "S.ciftAcik(acikTur: true, hal: .acik, mesgul: false)", "!S.ciftAcik(acikTur: true, hal: .acik, mesgul: true)",
      "!S.ciftAcik(acikTur: false, hal: .acik, mesgul: false)",
      "S.kararCevabi(turKapali: true, fiyatYok: false, hataVar: true) == .yenile",
      "S.kararCevabi(turKapali: false, fiyatYok: true, hataVar: true) == .cevrimdisi",
      "S.sonraSuresi(sonraMs: 1_000, t1Ms: 2_000) == nil", "S.sonraSuresi(sonraMs: 62_999, t1Ms: 1_000) == 61",
    ]) expect([iddia, g.includes(iddia)]).toEqual([iddia, true]);
    const h = (k: number | null, c: boolean, b: boolean, o: boolean) => S.acikHal({ kapatIstegiMs: k, canliVar: c, beslemeCanli: b, offlineCevap: o });
    expect([h(null, true, false, false), h(5, true, true, false), h(5, false, true, false), h(null, false, false, false), h(null, true, true, true)])
      .toEqual(['acik', 'kapaniyor', 'kayitOkunuyor', 'cevrimdisi', 'cevrimdisi']);
    expect([S.ciftAcik(true, 'acik', false), S.ciftAcik(true, 'acik', true), S.ciftAcik(false, 'acik', false)]).toEqual([true, false, false]);
    expect((['kapaniyor', 'kayitOkunuyor', 'cevrimdisi'] as const).every(x => !S.ciftAcik(true, x, false))).toBe(true);
    expect([S.kararCevabi(null), S.kararCevabi({ tur: 'turKapali' }), S.kararCevabi({ tur: 'fiyatYok' }), S.kararCevabi({ tur: 'ulasilamadi' })])
      .toEqual(['kabul', 'yenile', 'cevrimdisi', 'hata']);
    const son = Object.fromEntries(AFX!.kapanan.map(x => [x.ad, { ...x.sonTur, t1: x.tur.sonuc.t1 }])) as Record<string, HamNesne>;
    const c = son.sonraCozuldu;
    const sure = Math.floor(((c.sonraMs as number) - (c.t1 as number)) / 1000);
    expect(S.sonTur(c, c.t1 as number)).toEqual({ tur: 'vardi', i: c.i, cikis: c.cikis, seviye: c.sonra, sureSn: sure });
    expect(S.sonTur(son.izleniyor, son.izleniyor.t1 as number)).toEqual({ tur: 'izleniyor', i: 1, cikis: son.izleniyor.cikis, tp: son.izleniyor.tp, sl: son.izleniyor.sl });
    expect(S.sonTur(son.sonraVoid, null)).toEqual({ tur: 'okunamadi', i: 1 });
    expect(S.sonTur({ ...c, res: 'TP' }, null)).toEqual({ tur: 'yok' });
    expect(S.sonTur({ ...c, sonra: 'XX' }, null)).toEqual({ tur: 'yok' });
    expect(S.sonTur(c, null)).toEqual({ tur: 'vardi', i: 1, cikis: c.cikis, seviye: 'SL', sureSn: null });
    expect([S.sonraSuresi(1_000, 2_000), S.sonraSuresi(62_999, 1_000)]).toEqual([null, 61]);
  });
});

// ── L3 · kip + Server ──────────────────────────────────────────────────────

describe('L3 kip yalnız sabitlerden + Server çivileri', () => {
  olcumlu(serverVar, 'Server')(`Server p12.json → P12 kipi; yasak ad eklenince seçilmez; denetimli → oynanmaz (Server ${SERVER.ref})`, () => {
    const d = serverDersi();
    expect(d.durum).toBe('denetimli');
    expect(kipSec(d.sabitler)?.tur).toBe('p12');
    for (const a of ['TP_SL_MIN', 'STOP_MIN', 'IVLER']) expect([a, kipSec({ ...d.sabitler, [a]: { deger: 1 } })?.tur ?? null]).not.toEqual([a, 'p12']);
    for (const [a, v] of [['ELLE_KAPANIS', 0], ['SL_ATR', 0]] as const) expect([a, kipSec({ ...d.sabitler, [a]: { deger: v } })]).toEqual([a, null]);
    expect([tpSlOynanirMi(d.sabitler), dersOynanirMi({ id: 'P12', kalip: 'tp-sl-tur', sabitler: d.sabitler })]).toEqual([false, false]);
    expect([...RN_OYNANAN_KIPLER]).toEqual(['p01', 'p05']);
  });
  olcumlu(serverVar, 'Server')('tur gövdesi {} · karar gövdesi {islem:"kapat"} · önizleme sorgusu boş', () => {
    const src = git(SERVER, 'src/features/sk-train/kalip/tp-sl-tur.ts')!;
    expect(src).toMatch(/export const P12OyuncuGovdesiSemasi = z\.object\(\{\}\)\.strict\(\)/);
    expect(src).toMatch(/export const P12KapatKarariSemasi = z\.object\(\{ islem: z\.literal\('kapat'\) \}\)\.strict\(\)/);
    const sch = git(SERVER, 'src/features/sk-train/train.schema.ts') ?? '';
    expect(sch).toMatch(/P12OnizlemeSorgusu/);
  });
  olcumlu(iosVar, 'iOS')('iOS\'un Server fikstürü (sk_p12a) RN okuyucularından geçer', () => {
    for (const o of AFX!.onizleme) expect([o.ad, onizlemeEtiketle('P12', o.yanit)?.ders]).toEqual([o.ad, 'P12']);
    for (const g of AFX!.gorunurDurum) expect([g.ad, gorunurOku(g.yanit) !== null]).toEqual([g.ad, true]);
    expect(onizlemeEtiketle('P11', onz('dolu'))).toBeNull();
  });
  it('kip seçici P12 kipini KalipP12\'ye verir (iskelet değil)', async () => {
    const { baglam } = baglamKur({ etkin: false });
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<KalipTpSlTur baglam={baglam} />); });
    expect(r.root.findAll(n => n.props.testID === 'kalip-p12').length).toBeGreaterThan(0);
    expect(r.root.findAll(n => n.props.testID === 'train-kalip-iskelet')).toHaveLength(0);
    await act(async () => { r.unmount(); });
  });
});

// ── L4 · saf satırlar EN + TR ──────────────────────────────────────────────

describe('L4 saf satırlar', () => {
  afterEach(() => dilde('en'));
  olcumlu(iosVar, 'iOS')('önizleme kare 2 (Server p12Onizleme dolu): EN + TR; ATR fark hanesi referans fiyattan; plansız «—»', () => {
    dilde('en');
    expect(S.onizlemeSatirlari(onz('dolu'), 0.001, 14)).toEqual({
      stop: { metin: '$85,993.50', rol: 'zarar' }, tp: { metin: '$86,703.04', rol: 'amber' }, risk: { metin: '-$100.00', rol: 'zarar' },
      ucretEtiketi: 'FEE · 0.1%', ucret: { metin: 'TP -$42.31 · SL -$42.14', rol: 'zarar' }, atrEtiketi: 'ATR · 14 CANDLES', atr: { metin: '$236.51', rol: 'metin' },
    });
    dilde('tr');
    const t = S.onizlemeSatirlari(onz('dolu'), 0.001, 14);
    expect([t.stop.metin, t.ucretEtiketi, t.ucret.metin, t.atrEtiketi, t.atr.metin]).toEqual(['$85.993,50', 'ÜCRET · %0,1', 'TP -$42,31 · SL -$42,14', 'ATR · 14 MUM', '$236,51']);
    const b = S.onizlemeSatirlari(onz('offline'), null, null);
    expect([b.stop, b.tp, b.risk, b.ucret, b.ucretEtiketi]).toEqual([{ metin: '—', rol: 'soluk' }, { metin: '—', rol: 'soluk' }, S.BOS_HUCRE, S.BOS_HUCRE, 'ÜCRET · —']);
    expect([S.p12CevapHali(onz('dolu')), S.p12CevapHali(onz('offline')), S.p12CevapHali(onz('atrYok'))]).toEqual(['canli', 'fiyatYok', 'bekleniyor']);
    // ATR farkının hanesi referans fiyattan (KARAR 154, hane tablosu çağrılır; sabit dize yok): 1 $ altı coinde ince hane.
    const kucuk = { ...onz('dolu'), canli: { fiyat: 0.4321, zaman: 'x' }, atr: { ...onz('dolu').atr!, deger: 0.012345 } } as P12OnizlemeDto;
    dilde('en');
    const a = S.onizlemeSatirlari(kucuk, null, null).atr.metin;
    expect(a).toBe(farkDolar(0.012345, 0.4321, 'en'));
    expect(a).not.toBe(farkDolar(0.012345, 1, 'en'));
    expect([S.onizlemeNotu(onz('dolu')), S.onizlemeNotu(onz('offline')), S.onizlemeNotu(onz('atrYok')), S.onizlemeNotu(null)]).toEqual(['baslat', 'fiyatYok', null, null]);
  });
  olcumlu(iosVar, 'iOS')('açık bilet kare 3: dört hâl; net yalnız açık/kapanıyor; TUTMA sunucunun giriş anından; EN + TR', () => {
    dilde('en');
    const g = gor('acik');
    const d = dolumOf(AFX!.girisDolumu);
    const simdi = (g.girisMs as number) + 754_000;
    const a = S.acikBilet(g, d, 'acik', simdi);
    expect(a).toEqual({
      giris: '$77,455.77', tp: '$77,776.25', sl: '$77,295.53', buyukluk: '0.3174707890922214', tutma: '12:34', ucret: '$24.59', yol: 'OPEN',
      net: { metin: '-$49.18', rol: 'zarar' }, not: 'Close now or hold. Both are your call; the ledger only records the time.', notRolu: 'soluk',
    });
    const k = S.acikBilet(gor('kapatIstegi'), d, 'kapaniyor', simdi);
    expect([k.yol, k.net.metin, k.notRolu]).toEqual(['CLOSING', '-$49.18', 'vurgu']);
    expect([S.acikBilet(g, d, 'kayitOkunuyor', simdi).net, S.acikBilet(gor('offline'), d, 'cevrimdisi', simdi).not]).toEqual([S.BOS_HUCRE, 'No data. The round waits; missed trades are read when data returns.']);
    dilde('tr');
    const t = S.acikBilet(g, d, 'acik', simdi);
    expect([t.giris, t.buyukluk, t.yol, t.net.metin]).toEqual(['$77.455,77', '0,3174707890922214', 'AÇIK', '-$49,18']);
  });
  olcumlu(iosVar, 'iOS')('kapanan bilet (Server sonuc): HAND CLOSE rozeti net rolüyle; TUTMA sureS; not EN + TR', () => {
    dilde('en');
    const k = AFX!.kapanan.find(x => x.ad === 'sonraCozuldu')!.tur;
    const b = S.kapananBilet(k.sonuc, k.netP1x, dolumOf(k.dolumlar[0]));
    expect(b).toEqual({
      rozet: 'HAND CLOSE', rozetRolu: 'zarar', giris: '$77,455.77', tp: '$77,776.25', sl: '$77,295.53', buyukluk: '0.3174707890922214', tutma: '5:00', yol: 'HAND',
      net: { metin: '-$43.40', rol: 'zarar' }, not: 'Closed at $77,474.01. Gross +$5.79, fee -$49.19.',
    });
    expect(S.kapananBilet({ ...k.sonuc, res: 'TP' }, 7342, null)).toMatchObject({ rozet: 'TP', rozetRolu: 'veri', yol: 'TP', buyukluk: '—' });
    dilde('tr');
    expect(S.kapananBilet(k.sonuc, k.netP1x, null).not).toBe('$77.474,01 fiyatından kapandı. Brüt +$5,79, ücret -$49,19.');
    expect(S.kapananBilet(k.sonuc, k.netP1x, null).rozet).toBe('ELLE KAPANDI');
  });
  olcumlu(iosVar, 'iOS')('«Son tur, sonrası» satırı: dört hâl söz + rol (iOS SKP12SonTurKarti); EN + TR', () => {
    dilde('en');
    const son = Object.fromEntries(AFX!.kapanan.map(x => [x.ad, { s: x.sonTur, t1: x.tur.sonuc.t1 as number }]));
    expect(S.sonTurSatiri(S.sonTur(son.sonraCozuldu.s, son.sonraCozuldu.t1))).toEqual({ metin: 'Round 1: closed by hand at $77,474.01; price reached SL 12:52 later.', rol: 'zarar' });
    expect(S.sonTurSatiri(S.sonTur(son.izleniyor.s, son.izleniyor.t1))).toEqual({ metin: 'Round 1: closed by hand at $77,474.01. TP $77,776.25 and SL $77,295.53 are on watch.', rol: 'veri' });
    expect(S.sonTurSatiri(S.sonTur(son.sonraVoid.s, null))).toEqual({ metin: 'Round 1: what came after could not be read.', rol: 'vurgu' });
    expect(S.sonTurSatiri({ tur: 'yok' })).toEqual({ metin: 'No hand close yet.', rol: 'soluk' });
    expect(S.sonTurSatiri(S.sonTur({ ...son.sonraCozuldu.s, sonra: 'TP' }, null)).rol).toBe('amber');
    dilde('tr');
    expect(S.sonTurSatiri(S.sonTur(son.sonraCozuldu.s, son.sonraCozuldu.t1)).metin).toBe("Tur 1: $77.474,01 fiyatından elle kapandı; fiyat 12:52 sonra SL'ye vardı.");
  });
  it('son biten: VOID → kapanan + 1 · KAPANDI → tur · yok → null; tuş LOADING', () => {
    const tur = (sira: number, durum: Tur['durum'], o: Partial<Tur> = {}) => turOf({ id: `t${sira}`, sira, durum, ...o });
    expect(S.sonBiten([tur(1, 'KAPANDI'), tur(2, 'VOID')])).toEqual({ void: 2 });
    expect(S.sonBiten([tur(1, 'VOID'), tur(2, 'VOID')])).toEqual({ void: 1 });
    const k = tur(1, 'KAPANDI', { sonuc: { res: 'TP' } });
    expect(S.sonBiten([tur(2, 'VOID'), k].reverse())).toEqual({ void: 2 });
    expect(S.sonBiten([k])).toEqual({ tur: k });
    expect(S.sonBiten([tur(1, 'ACIK')])).toBeNull();
    dilde('en');
    expect([p12TusMetni({ tur: 'baglaniyor' }), p12TusMetni({ tur: 'baslat', sira: 2 })]).toEqual(['LOADING', 'START ROUND 2']);
    dilde('tr');
    expect(p12TusMetni({ tur: 'baglaniyor' })).toBe('YÜKLENİYOR');
    dilde('en');
  });
});

// ── L5 · görünüm ───────────────────────────────────────────────────────────

const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P12', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: 10, bitenTur: 0, acildi: 'x', bitti: null, turlar: [], karne: null, siradakiTur: null, ...o,
});
function turOf(o: Partial<Tur> = {}): Tur {
  return {
    id: 't1', sira: 1, kalip: 'tp-sl-tur', durum: 'KAPANDI', sembol: 'BTCUSDT', aralik: '1s', acilisMumMs: null, kapanisMumMs: null,
    karar: {}, sonuc: null, netP1x: -4340, ucretP1x: 4919, oyuncuKarari: true, kararAni: null, kapatan: null, sinyalId: null,
    olusturuldu: 'x', kapandi: null, dolumlar: [], gorunurDurum: null, ...o,
  };
}
const SABITLER: Record<string, { deger: unknown }> = {
  FEE: { deger: 0.001 }, RISK: { deger: 100 }, N: { deger: 10 }, IV: { deger: '15m' }, ATRN: { deger: 14 }, SL_ATR: { deger: 1 },
  TP_KAT: { deger: 2 }, ELLE_KAPANIS: { deger: 1 }, YON: { deger: 'LONG' }, SEMBOL: { deger: 'BTCUSDT' },
};
function baglamKur(o: { sefer?: Sefer; etkin?: boolean; onizleme?: () => Promise<Sonuc<unknown>>; kararVer?: (id: string, k: HamNesne) => Promise<TrainHatasi | null> }) {
  const ders = { id: 'P12', kalip: 'tp-sl-tur', sabitler: SABITLER, sonucCumleleri: {} } as unknown as DersDetay;
  const sorgular: unknown[] = [];
  const turAc = jest.fn(async () => null);
  const kararVer = jest.fn(o.kararVer ?? (async () => null));
  const baglam: KalipBaglami = {
    ders, sefer: o.sefer ?? seferOf(), tur: null, turAc, kararVer, okumaHatasi: null, yenidenSor: () => undefined,
    etkin: o.etkin ?? true, gorunurDurum: null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown, sorgu: unknown) => {
      sorgular.push(sorgu);
      const s = await (o.onizleme ?? (async (): Promise<Sonuc<unknown>> => ({ veri: onz('dolu') })))();
      if (s.hata) return s;
      const v = coz(s.veri);
      return v === null ? { hata: { tur: 'ulasilamadi' } } : { veri: v };
    }) as KalipBaglami['onizleme'],
  };
  return { baglam, sorgular, turAc, kararVer };
}
const kur = async (o: Parameters<typeof baglamKur>[0]) => {
  const b = baglamKur(o);
  mockGrafik.p = [];
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipP12 baglam={b.baglam} />); });
  await act(async () => { await Promise.resolve(); });
  return { r, ...b };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length > 0;
const sonGrafik = () => mockGrafik.p[mockGrafik.p.length - 1] as { sembol: string; cizgiler: Array<{ id: string; fiyat: number }> };
const acikTur = (gd: string, girisOnce = 754_000): Tur => turOf({
  id: 'ta', sira: 1, durum: 'ACIK', netP1x: null, dolumlar: [dolumOf(AFX!.girisDolumu)],
  gorunurDurum: { ...gor(gd), girisMs: Date.now() - girisOnce } as never,
});

describe('L5 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers(); dilde('en'); mockFx.eylem.mockClear(); });
  afterEach(() => { jest.useRealTimers(); dilde('en'); });
  olcumlu(iosVar, 'iOS')('tur öncesi: boş sorgu; büyük fiyat; çizgiler canlı + plan; grafik taban sembol; satırlar; START ROUND 1; son tur kartı', async () => {
    const { r, sorgular } = await kur({});
    expect(sorgular).toEqual([{}]);
    const m = metin(r);
    for (const x of ['$86,230.01', '$85,993.50', 'TP -$42.31 · SL -$42.14', 'START opens the round at the live price.', 'START ROUND 1', 'No hand close yet.']) expect([x, m.includes(x)]).toEqual([x, true]);
    const g = sonGrafik();
    expect([g.sembol, g.cizgiler.map(c => c.id)]).toEqual(['BTC', ['train.entry', 'train.tp', 'train.sl']]);
    expect(say(r, 'p01-iz-bos')).toBe(10);
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect(sorgular).toHaveLength(2);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('önizleme hâlleri: OFFLINE satırı (zarar) + tuş OFFLINE · ATR yok → LOADING · 429 son cevabı tutar · hata düşürür · etkin değil sormaz', async () => {
    const a = await kur({ onizleme: async () => ({ veri: onz('offline') }) });
    expect([var_(a.r, 'p12-cevrimdisi'), a.r.root.findByProps({ testID: 'p12-tus' }).props.etiket]).toEqual([true, 'OFFLINE']);
    await act(async () => { a.r.unmount(); });
    const b = await kur({ onizleme: async () => ({ veri: onz('atrYok') }) });
    expect(b.r.root.findByProps({ testID: 'p12-tus' }).props.etiket).toBe('LOADING');
    await act(async () => { b.r.unmount(); });
    let n = 0;
    const c = await kur({ onizleme: async () => (n++ === 0 ? { veri: onz('dolu') } : { hata: { tur: 'sinirli' } as TrainHatasi }) });
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect([metin(c.r).includes('$85,993.50'), sonGrafik().cizgiler.length]).toEqual([true, 3]);
    await act(async () => { c.r.unmount(); });
    n = 0;
    const d = await kur({ onizleme: async () => (n++ === 0 ? { veri: onz('dolu') } : { hata: { tur: 'ulasilamadi' } as TrainHatasi }) });
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect([metin(d.r).includes('$85,993.50'), sonGrafik().cizgiler, var_(d.r, 'p12-onizleme-hata')]).toEqual([false, [], true]);
    await act(async () => { d.r.unmount(); });
    const e = await kur({ etkin: false });
    expect(e.sorgular).toHaveLength(0);
    await act(async () => { e.r.unmount(); });
  });
  it('START gövdesi {} (seçim yok)', async () => {
    const { r, turAc } = await kur({ onizleme: async () => ({ veri: onz('dolu') }) });
    await act(async () => { r.root.findByProps({ testID: 'p12-tus' }).props.basildi(); });
    expect(turAc).toHaveBeenCalledWith({});
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('açık tur: önizleme sorulmaz; bilet + net; ROUND 1 OPEN; ŞİMDİ KAPAT {islem:"kapat"} + ses; TUT istek yok + aynı ses', async () => {
    const t = acikTur('acik');
    const { r, sorgular, kararVer } = await kur({ sefer: seferOf({ turlar: [t] }) });
    expect(sorgular).toHaveLength(0);
    expect(var_(r, 'p12-bilet')).toBe(true);
    expect(metin(r)).toContain('-$49.18');
    expect(r.root.findByProps({ testID: 'p12-tus' }).props.etiket).toMatch(/^ROUND 1 OPEN · 12:3[4-5]$/);
    expect(sonGrafik().cizgiler.map(c => [c.id, c.fiyat])).toEqual([['train.entry', 77455.77], ['train.tp', gor('acik').tp], ['train.sl', gor('acik').sl]]);
    const kapat = r.root.findByProps({ testID: 'p12-kapat' });
    const tut = r.root.findByProps({ testID: 'p12-tut' });
    expect([kapat.props.acik, tut.props.acik, kapat.props.renk === tut.props.renk, kapat.props.asgariYukseklik === tut.props.asgariYukseklik]).toEqual([true, true, true, true]);
    await act(async () => { tut.props.basildi(); });
    expect([kararVer.mock.calls.length, mockFx.eylem.mock.calls]).toEqual([0, [['action', 'light']]]);
    await act(async () => { r.root.findByProps({ testID: 'p12-kapat' }).props.basildi(); });
    expect(kararVer).toHaveBeenCalledWith('ta', { islem: 'kapat' });
    expect(mockFx.eylem.mock.calls).toEqual([['action', 'light'], ['action', 'light']]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('karar cevapları: ROUND_CLOSED satırsız · MARKET_OFFLINE → OFFLINE (çift kilitli) yeni canlı anında kalkar · öteki hata satırı', async () => {
    const t = acikTur('acik');
    const a = await kur({ sefer: seferOf({ turlar: [t] }), kararVer: async () => ({ tur: 'turKapali' }) });
    await act(async () => { a.r.root.findByProps({ testID: 'p12-kapat' }).props.basildi(); });
    expect(var_(a.r, 'p12-hata')).toBe(false);
    await act(async () => { a.r.unmount(); });
    const b = baglamKur({ sefer: seferOf({ turlar: [t] }), kararVer: async () => ({ tur: 'fiyatYok' }) });
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<KalipP12 baglam={b.baglam} />); });
    await act(async () => { r.root.findByProps({ testID: 'p12-kapat' }).props.basildi(); });
    expect([r.root.findByProps({ testID: 'p12-kapat' }).props.acik, metin(r).includes('No data. The round waits')]).toEqual([false, true]);
    const yeni = { ...t, gorunurDurum: { ...(t.gorunurDurum as HamNesne), canli: { ...((t.gorunurDurum as HamNesne).canli as HamNesne), zamanMs: 1793750705000 } } } as Tur;
    await act(async () => { r.update(<KalipP12 baglam={{ ...b.baglam, sefer: seferOf({ turlar: [yeni] }) }} />); });
    expect(r.root.findByProps({ testID: 'p12-kapat' }).props.acik).toBe(true);
    await act(async () => { r.unmount(); });
    const c = await kur({ sefer: seferOf({ turlar: [t] }), kararVer: async () => ({ tur: 'gecersizKarar' }) });
    await act(async () => { c.r.root.findByProps({ testID: 'p12-kapat' }).props.basildi(); });
    expect(var_(c.r, 'p12-hata')).toBe(true);
    await act(async () => { c.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('kapatma isteği: rozet + yol KAPANIYOR, not vurgu, çift kilitli; sunucu canlısı yok + besleme yok → OFFLINE notu', async () => {
    const a = await kur({ sefer: seferOf({ turlar: [acikTur('kapatIstegi')] }) });
    const m = metin(a.r);
    expect([m.includes('CLOSING'), m.includes('Closing at the next live trade'), a.r.root.findByProps({ testID: 'p12-kapat' }).props.acik]).toEqual([true, true, false]);
    await act(async () => { a.r.unmount(); });
    const b = await kur({ sefer: seferOf({ turlar: [acikTur('offline')] }) });
    expect([metin(b.r).includes('No data. The round waits'), b.r.root.findByProps({ testID: 'p12-tut' }).props.acik]).toEqual([true, false]);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('tur sonrası: son kapanan bilet + VOID satırı (sıra kapanan + 1) + defter dolu; TR baytları', async () => {
    const k = AFX!.kapanan.find(x => x.ad === 'sonraCozuldu')!;
    const kap = turOf({ sira: 1, sonuc: k.tur.sonuc, netP1x: k.tur.netP1x, dolumlar: [dolumOf(k.tur.dolumlar[0])] });
    const a = await kur({ sefer: seferOf({ bitenTur: 1, turlar: [kap], karne: { sonTur: k.sonTur } }) });
    const m = metin(a.r);
    for (const x of ['HAND CLOSE', 'Closed at $77,474.01. Gross +$5.79, fee -$49.19.', 'price reached SL 12:52 later']) expect([x, m.includes(x)]).toEqual([x, true]);
    await act(async () => { a.r.unmount(); });
    const b = await kur({ sefer: seferOf({ bitenTur: 1, turlar: [kap, turOf({ id: 'v', sira: 2, durum: 'VOID', netP1x: null })] }) });
    expect(metin(b.r)).toContain('Round 2 void: the missed trades could not be read.');
    await act(async () => { b.r.unmount(); });
    const c = await kur({ sefer: seferOf({ bitenTur: 10, durum: 'BITTI' }) });
    expect(var_(c.r, 'p12-defter-dolu')).toBe(true);
    await act(async () => { c.r.unmount(); });
    dilde('tr');
    const d = await kur({});
    for (const x of ['TUR 1 BAŞLAT', 'BAŞLAT turu canlı fiyattan açar.', 'Henüz elle kapanış yok.', 'ÜCRET · %0,1']) expect([x, metin(d.r).includes(x)]).toEqual([x, true]);
    await act(async () => { d.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('karne bölümü: kayıtta P12; ayna + defter + açık satır (n + 1) + bekleme; TR', async () => {
    expect(KALIP_KARNELERI.P12).not.toBeNull();
    const Bolum = KALIP_KARNELERI.P12!;
    const f = kFikstur();
    const v = f.durumlar.find(x => x.ad === 'void2')!.karne;
    const ders = { id: 'P12', kalip: 'tp-sl-tur', sabitler: SABITLER, sonucCumleleri: {} } as never;
    const sefer = seferOf({ bitenTur: v.n as number, turlar: [acikTur('acik', SURE_MS)], karne: v });
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<Bolum ders={ders} sefer={sefer} karne={v} />); });
    expect(r.root.findAll(n => typeof n.type === 'string' && (n.props.testID === 'p12-defter-satir' || n.props.testID === 'p12-defter-acik'))).toHaveLength(10);
    const ac = r.root.findAll(n => typeof n.type === 'string' && n.props.testID === 'p12-defter-acik')[0];
    expect(ac.props.accessibilityLabel).toBe('7 open 1:02:00 … —');
    const m = metin(r);
    for (const x of ['4 rounds left. The ledger keeps your rounds across days. VOID: 2', 'FEE · 0.1%']) expect([x, m.includes(x)]).toEqual([x, true]);
    await act(async () => { r.unmount(); });
    dilde('tr');
    await act(async () => { r = ReactTestRenderer.create(<Bolum ders={ders} sefer={sefer} karne={v} />); });
    expect(metin(r)).toContain('4 tur kaldı. Defter günler arasında saklar. VOID: 2');
    await act(async () => { r.unmount(); });
  });
  it('p12Cizgileri: süren turda gorunurDurum (önizleme varsa da) · BIRAK fazı çizgisiz · görünür yoksa dolum', () => {
    expect(p12Cizgileri({ surenVar: true, gorunur: { faz: 'pozisyon', giris: 1, tp: 3, sl: 0.5 } as never, dolumFiyati: 9, onizleme: null }).map(c => [c.id, c.fiyat]))
      .toEqual([['train.entry', 1], ['train.tp', 3], ['train.sl', 0.5]]);
    expect(p12Cizgileri({ surenVar: true, gorunur: { faz: 'birak', giris: 1, tp: 3, sl: 0.5 } as never, dolumFiyati: 9, onizleme: null })).toEqual([]);
    expect(p12Cizgileri({ surenVar: true, gorunur: null, dolumFiyati: 9, onizleme: null }).map(c => c.fiyat)).toEqual([9]);
    expect(p12Cizgileri({ surenVar: false, gorunur: null, dolumFiyati: null, onizleme: null })).toEqual([]);
  });
});
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;

// ── L6 · iOS kaynak çivileri ───────────────────────────────────────────────

describe('L6 iOS kaynak çivileri', () => {
  olcumlu(iosVar, 'iOS')('P12 dil anahtarları: iOS P12 bölümü + SKP12Parcalari + SKP12Karnesi = RN P12 dosyaları', () => {
    const tpsl = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipTpSlTur.swift')!;
    const bolum = tpsl.slice(tpsl.indexOf('// MARK: - P12 · elle kapatma'), tpsl.indexOf('// MARK: - P05 · işaret penceresi'));
    const kaynak = `${bolum}\n${git(IOS, 'CryptoHighway/SK/Train/SKP12Parcalari.swift')}\n${git(IOS, 'CryptoHighway/SK/Train/SKP12Karnesi.swift')}`;
    const ios = new Set([...kaynak.matchAll(/"(sk\.train\.p12\.[A-Za-z0-9.]+)"/g)].map(m => m[1]));
    const rnSrc = ['P12.tsx', 'P12Parcalar.tsx'].map(f => fs.readFileSync(path.join(D, 'kalip/tpSlTur', f), 'utf8')).join('\n');
    const rn = new Set([...rnSrc.matchAll(/'(sk\.train\.p12\.[A-Za-z0-9.]+)'/g)].map(m => m[1]));
    // Öğretmen cümlesinin çoğulu (`cumle.izleniyor`) R-D'nin evinde (`OgretmenCumlesi`), kalıp dosyasında değil.
    expect([...ios].filter(k => !rn.has(k) && !k.startsWith('sk.train.p12.cumle.')).sort()).toEqual([]);
    expect([...rn].filter(k => !ios.has(k)).sort()).toEqual([]);
  });
  olcumlu(iosVar, 'iOS')('iOS azamiSatir / azamiSure P12 karnesinde de aynı; tek kilit ve tek görünüm (iki tuş aynı bileşen)', () => {
    const k12 = git(IOS, 'CryptoHighway/SK/Train/SKP12Karnesi.swift')!;
    expect(k12).toMatch(/azamiSatir|SKP11KarneSunum\.azamiSatir/);
    const src = fs.readFileSync(path.join(D, 'kalip/tpSlTur/P12Parcalar.tsx'), 'utf8');
    const cift = src.slice(src.indexOf('export const P12KararCifti'), src.indexOf('/** «Son tur, sonrası»'));
    expect((cift.match(/<SkAksiyonTusu/g) ?? []).length).toBe(1);
    expect((cift.match(/ortak\('/g) ?? []).length).toBe(2);
  });
});

// ── L7 · doktrin ───────────────────────────────────────────────────────────

describe('L7 doktrin', () => {
  it('P12 dosyalarında ders adı (sözleşme etiketi dışında), istek yolu, para hesabı, literal renk, toUpperCase yok', () => {
    for (const f of ['P12.tsx', 'P12Parcalar.tsx']) {
      const src = fs.readFileSync(path.join(D, 'kalip/tpSlTur', f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
        .replace("onizlemeEtiketle('P12', v)", '').replace("e.ders === 'P12'", '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|#[0-9a-fA-F]{3,8}\b|rgba?\(|toUpperCase|'P(0[1-9]|1[0-8])'/.test(src)]).toEqual([f, false]);
    }
  });
});
