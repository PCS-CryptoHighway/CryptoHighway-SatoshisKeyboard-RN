/**
 * R-10 · P10 `ikili` (TRAIN-ESLIK dalga 2) — iOS `SKKalipIkili` + `SKP10Parcalari` + `SKP10Karnesi` ikizine ve Server'a çivili.
 *   T1 saf katman = iOS probe'u `sk_p10_tahmin_probe.swift`nin iddiaları (elle aktarıldı; probe + iOS P10-SAF bloğu sha ile
 *      çivili — iOS bir vakayı ya da kuralı değiştirirse 🔴, yeniden aktar) + iOS T9 fikstürü (`sk_p10_t9_fikstur.json`, Server
 *      Zod'undan geçmiş önizleme ve görünür durumlar) RN okuyucularından.
 *   T2 kare 4–5 karne = iOS nöbeti `sk_p10_karne_guard.py`nin KENDİ kâhini (`kahin` · `TR_ELLE`, `python3 -I`) iOS karne
 *      fikstürünün 9 durumu (Server S-P10-2 `ikiliEki.karne`, gerçek Binance 1d) üzerinde EN + TR; kâhinin sözlüğü Server
 *      kataloğu (`i18n/en/train.json`). K24 saat biçimi + sınır biçimleri.
 *   T3 Server: P10 `ikili` `denetimli` (K3 → `RN_OYNANAN_KALIPLAR` dışı); sabitler → kurulum; kilit gövdesi = `IkiliKararGovdesi`
 *      alanları; kilit ve ret nedenleri = Server `IKILI_KILIT_NEDENLERI` / `IKILI_RED_NEDENLERI`; hata sınıfları (T9 `hata`).
 *   T4 görünüm EN + TR: çift seçimi → önizleme sorgusu · iki çizgi + dikeyler + pencere tarihi · ara hâller · sürgü → kilit
 *      gövdesi · LOCKING… · PENCERE_ESKI · OFFLINE / 429 · defter + ölçüm alanı · olay tostu · karne · şerit (çift + sayaç).
 *   T5 doktrin: P10 dosyalarında istek yolu, `toUpperCase`, literal renk yok.
 *   T6 kayıt satırları.
 */
import React from 'react';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../../../fx/fx', () => ({ fx: { eylem: jest.fn(), sistem: jest.fn() } }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
// X218: her git / python3 çağrısı süre sınırlı (120 sn + SIGKILL; girdisizde stdin kapalı) — test asılı kalmaz.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { fx } from '../../../fx/fx';
import { fiyatDolar } from '../../../sayi/sayi';
import * as S from '../kalip/ikili/sunum';
import { KalipIkili, ikiliKurulumu, tazelemeMs } from '../kalip/KalipIkili';
import { P10Karnesi, ikiCizgiOlcegi } from '../kalip/ikili/P10Parcalar';
import { KALIP_KAYDI, type KalipBaglami } from '../kalip/kayit';
import { oynanirMi } from '../bicim';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import { TrainTurDurumu } from '../bilesen';
import { dersle, hataSinifla, type OnizlemeSorgusu, type TrainHatasi } from '../servis';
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
const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
const TR = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;

type T9 = {
  onizleme: Array<{ ad: string; yanit: Record<string, unknown> }>; gorunurDurum: Array<{ ad: string; yanit: Record<string, unknown> }>;
  hata: Array<{ ad: string; status: number; govde: { code: string; details?: Record<string, unknown> }; beklenen: string }>;
  sozlesme: { A_SYMS: string; B_SYMS: string; pariteGirdisi: string[]; adimlar: number[]; pencereMs: number };
};
const t9 = (): T9 => JSON.parse(git(IOS, 'tools/numbers/sk_p10_t9_fikstur.json')!);
const t9On = (ad: string) => t9().onizleme.find(x => x.ad === ad)!.yanit;
const t9G = (ad: string) => t9().gorunurDurum.find(x => x.ad === ad)!.yanit;
const blok = (src: string, ad: string) => src.slice(src.indexOf(`// ${ad}:BAS`), src.indexOf(`// ${ad}:SON`));

// ── yapıcılar (iOS probe'unun JSON'ları) ─────────────────────────────────────

const onz = (a: string, b: string, kilitAcik: boolean, neden: string | null) =>
  S.onizlemeDurumu({ kalip: 'ikili', a, b, pencereMs: 1793836800000, okunduMs: 1793883720000, seri: null, eksik: null, kilitAcik, neden, canli: { a: null, b: null } });
const tahminHam = (id: string, n: number, st: string, isabet: boolean | null, a = 'BTC', b = 'ETH'): Record<string, unknown> => ({
  id, n, a, b, pencereMs: 1, kilitMs: 2, tahminAdim: 4, tahmin: 0.2, deneme: 1, st, olcum: null, bolge: null, tahminBolge: 'GEVSEK',
  isabet, fark: null, eksikSeri: st === 'void' ? 'b' : null, olay: null,
});
const gorunurHam = (tahminler: Array<Record<string, unknown>>, sonCift: { a: string; b: string } | null) =>
  ({ tahminler, sayac: { olculen: 1, boyu: 5, isabet: 0, sonCift, sonOlcum: null }, turYeri: null, canli: null });
const tahmin = (id: string, n: number, st: string, isabet: boolean | null) => S.gorunurDurumu(gorunurHam([tahminHam(id, n, st, isabet)], null))!.tahminler[0];

// ── T1 · iOS probe ────────────────────────────────────────────────────────

describe('T1 saf katman = iOS sk_p10_tahmin_probe (iOS fikstürü)', () => {
  olcumlu(iosVar, 'iOS')(`T1a aktarılan bloklar ref'tekiler (iOS ${IOS.ref}; değişirse yeniden aktar)`, () => {
    // iOS bloklarından biri değişirse 🔴: probe iddiaları + iOS kuralları yeniden okunup RN'e aktarılır, sha güncellenir.
    expect({
      probe: sha12(git(IOS, 'tools/numbers/sk_p10_tahmin_probe.swift')!),
      saf: sha12(blok(git(IOS, 'CryptoHighway/SK/Train/SKP10Parcalari.swift')!, 'P10-SAF')),
      karneSaf: sha12(blok(git(IOS, 'CryptoHighway/SK/Train/SKP10Karnesi.swift')!, 'P10-SAF')),
    }).toEqual({ probe: PROBE_SHA, saf: SAF_SHA, karneSaf: KARNE_SAF_SHA });
  });

  it('ara hâl sırası (probe 1–10) · kilit gövdesi · coin kodu', () => {
    const tam = onz('BTC', 'ETH', true, null);
    expect(tam).not.toBeNull();
    const se = (a: string | null, b: string | null, onizleme: S.Onizleme | null, okunamadi: boolean, bekleyenVar: boolean, dokunuldu: boolean) =>
      S.sebep({ a, b, onizleme, okunamadi, bekleyenVar, dokunuldu });
    expect(se(null, 'ETH', tam, true, true, true)).toEqual({ tur: 'ciftYok' });
    expect(se('BTC', 'BTC', tam, true, true, true)).toEqual({ tur: 'kapi', neden: 'AYNI_COIN' });
    expect(se('BTC', 'ETH', tam, true, true, true)).toEqual({ tur: 'kapi', neden: 'OFFLINE' });
    expect(se('BTC', 'ETH', tam, false, true, true)).toEqual({ tur: 'kapi', neden: 'BEKLEYEN_VAR' });
    expect(se('BTC', 'SOL', tam, false, false, true)).toEqual({ tur: 'yukleniyor' });
    expect(se('BTC', 'ETH', null, false, false, true)).toEqual({ tur: 'yukleniyor' });
    expect(se('BTC', 'ETH', onz('BTC', 'ETH', false, 'TUR_DOLU'), false, false, true)).toEqual({ tur: 'kapi', neden: 'TUR_DOLU' });
    expect(se('BTC', 'ETH', tam, false, false, false)).toEqual({ tur: 'surguyeDokunulmadi' });
    expect(se('BTC', 'ETH', tam, false, false, true)).toBeNull();
    // Bilinmeyen sunucu nedeni sebep değildir; kilit kapalıysa yükleniyor (satır uydurulmaz).
    expect(se('BTC', 'ETH', onz('BTC', 'ETH', false, 'YENI_NEDEN'), false, false, true)).toEqual({ tur: 'yukleniyor' });
    expect(S.sebepMetni({ tur: 'kapi', neden: 'bilinmeyen' })).toBeNull();
    expect(S.kilitGovdesi({ a: 'BTC', b: 'ETH', onizleme: tam, adim: -7, sebep: null })).toEqual({ a: 'BTC', b: 'ETH', pencereMs: 1793836800000, tahminAdim: -7 });
    expect(S.kilitGovdesi({ a: 'BTC', b: 'ETH', onizleme: tam, adim: -7, sebep: { tur: 'surguyeDokunulmadi' } })).toBeNull();
    expect(S.kilitGovdesi({ a: 'BTCUSDT', b: 'ETH', onizleme: tam, adim: 0, sebep: null })?.a).toBe('BTC');
    expect(S.kilitGovdesi({ a: 'BTC', b: 'ETH', onizleme: tam, adim: null, sebep: null })).toBeNull();
    expect(S.onizlemeSorgusu('BTCUSDT', 'PAXGUSDT')).toEqual({ a: 'BTC', b: 'PAXG' });
  });

  it('liste · pencereler · dikeyler · pencere tarihi · saat · ölçek', () => {
    expect(S.liste('BTC, ETH,SOLUSDT,')).toEqual(['BTC', 'ETH', 'SOL']);
    expect(S.liste('USDT')).toEqual(['USDT']);
    expect(S.pencereler('120,15,30,90,15')).toEqual([15, 30, 90, 120]);
    expect(S.pencereler('0,-3,x,7')).toEqual([7]);
    const t = Array.from({ length: 120 }, (_, i) => i * 86_400_000);
    const d = S.dikeyler(t, [15, 30, 90, 120]);
    expect([d.map(x => x.gun), d.map(x => x.zamanMs)]).toEqual([[15, 30, 90], [t[105], t[90], t[30]]]);
    expect(S.dikeyler(t.slice(0, 20), [15, 30, 90, 120]).map(x => x.gun)).toEqual([15]);
    expect(S.dikeyler(Array.from({ length: 130 }, (_, i) => i), [15, 30, 90, 120]).map(x => x.gun)).toEqual([15, 30, 90]);
    expect(S.dikeyler(t, [])).toEqual([]);
    const p = S.pencereAraligi(1793836800000, 120, 86_400_000);
    expect([S.tarih(p.basMs), S.tarih(p.sonMs)]).toEqual(['2026-07-08', '2026-11-04']);
    expect(S.saat(1793883720000, 'Europe/Istanbul')).toBe('16:02');
    expect([S.olcekKonumu(-1), S.olcekKonumu(1), S.olcekKonumu(0.5), S.olcekKonumu(3)]).toEqual([0, 1, 0.75, 1]);
    expect(S.bolgeAraligi('TERS')).toEqual([0, 0.25]);
    expect(S.bolgeAraligi('GEVSEK')).toEqual([0.25, 0.5]);
    expect(S.bolgeAraligi('BIRLIKTE')).toEqual([0.75, 0.25]);
  });

  it('olay izi · ses · odak · şerit çifti / sayacı / rozet · sürgü sınırı · fiyat satırı', () => {
    const bek = tahmin('t1', 1, 'bekliyor', null);
    const olc = tahmin('t1', 1, 'olculdu', true);
    const vd = tahmin('t2', 2, 'void', null);
    expect(S.yeniSonuclar(null, [olc])).toEqual([]);
    expect(S.yeniSonuclar({ t1: 'bekliyor' }, [olc]).map(x => x.id)).toEqual(['t1']);
    expect(S.yeniSonuclar({ t1: 'olculdu' }, [olc])).toEqual([]);
    expect([S.ses(olc), S.ses(tahmin('t3', 3, 'olculdu', false)), S.ses(vd)]).toEqual(['kazanc', 'kayip', 'soluk']);
    expect(S.odak([bek, vd])?.id).toBe('t2');
    expect(S.iz([bek, olc])).toEqual({ t1: 'olculdu' });
    const iki = S.gorunurDurumu(gorunurHam([tahminHam('t1', 1, 'bekliyor', null, 'BTC', 'ETH'), tahminHam('t3', 3, 'bekliyor', null, 'SOL', 'PAXG'), tahminHam('t2', 2, 'bekliyor', null, 'JUP', 'BTC')], { a: 'BTC', b: 'ETH' }));
    expect(iki).not.toBeNull();
    expect(S.seritCifti(iki)).toEqual({ a: 'SOL', b: 'PAXG' });
    expect(S.seritCifti(S.gorunurDurumu(gorunurHam([], { a: 'ETH', b: 'PAXG' })))).toEqual({ a: 'ETH', b: 'PAXG' });
    expect([S.seritCifti(S.gorunurDurumu(gorunurHam([], null))), S.seritCifti(null)]).toEqual([null, null]);
    expect(S.rozetCoini(iki)).toBe('SOL');
    expect(S.rozetCoini(S.gorunurDurumu(gorunurHam([], { a: 'ETH', b: 'PAXG' })))).toBe('ETH');
    expect([S.rozetCoini(S.gorunurDurumu(gorunurHam([], null))), S.rozetCoini(null)]).toEqual([null, null]);
    expect([S.adimSiniri(0.05), S.adimSiniri(0.1), S.adimSiniri(0.25), S.adimSiniri(0.051), S.adimSiniri(0.07)]).toEqual([20, 10, 4, 20, 14]);
    expect([S.adimSiniri(1 / 3), S.adimSiniri(0), S.adimSiniri(-0.05), S.adimSiniri(NaN)]).toEqual([3, 0, 0, 0]);
    expect(S.seritSayaci(iki, true, 9)).toEqual({ n: 1, boyu: 5 });
    expect(S.seritSayaci(null, false, 5)).toEqual({ n: 0, boyu: 5 });
    expect(S.seritSayaci(null, true, 5)).toBeNull();
    expect(S.seritSayaci(null, false, null)).toBeNull();
    const bic = (x: number) => `$${Math.trunc(x)}`;
    expect(S.fiyatSatiri('BTC', 'PAXG', { BTC: 76099, PAXG: 4057, ETH: 2237 }, bic)).toBe('BTC $76099 · PAXG $4057');
    expect(S.fiyatSatiri('BTC', 'JUP', { BTC: 76099 }, bic)).toBe('BTC $76099 · JUP —');
    expect(S.fiyatSatiri('BTC', null, { BTC: 1 }, bic)).toBeNull();
  });

  olcumlu(iosVar, 'iOS')('T9 fikstürü: önizleme 6 hâl + görünür durum 3 hâl RN okuyucularından; iOS\'un reddettikleri düşer', () => {
    const f = t9();
    for (const o of f.onizleme) expect([o.ad, S.onizlemeDurumu(o.yanit) !== null]).toEqual([o.ad, true]);
    expect(S.onizlemeDurumu(t9On('eksikB'))?.eksik).toBe('b');
    expect(S.onizlemeDurumu(t9On('offline'))?.neden).toBe('OFFLINE');
    expect(S.onizlemeDurumu({ ...t9On('tam'), eksik: 'zzz', neden: 'YENI' })).toMatchObject({ eksik: null, neden: 'bilinmeyen' });
    expect(S.onizlemeDurumu({ ...t9On('tam'), kalip: 'rejim' })).toBeNull();
    const eksikAlanli = { ...t9On('tam') };
    delete eksikAlanli.seri; delete eksikAlanli.eksik; delete eksikAlanli.neden;
    expect(S.onizlemeDurumu(eksikAlanli)).toMatchObject({ seri: null, eksik: null, neden: null });
    for (const g of f.gorunurDurum) expect([g.ad, S.gorunurDurumu(g.yanit) !== null]).toEqual([g.ad, true]);
    const k = t9G('karisik') as { tahminler: Array<Record<string, unknown>> };
    const boz = (alan: string, deger: unknown) => S.gorunurDurumu({ ...k, tahminler: [{ ...k.tahminler[0], [alan]: deger }, ...k.tahminler.slice(1)] });
    expect([boz('st', 'yeni'), boz('tahminBolge', 'X'), boz('bolge', 'X'), boz('eksikSeri', 'c'), boz('olcum', { r15: 1 }), boz('n', 0)]).toEqual([null, null, null, null, null, null]);
    expect(S.gorunurDurumu({ ...t9G('bos'), sayac: { olculen: 0, boyu: 0, isabet: 0, sonCift: null, sonOlcum: null } })).toBeNull();
    const olaysiz = { ...k.tahminler[0] };
    delete olaysiz.olay;
    expect(S.gorunurDurumu({ ...k, tahminler: [olaysiz] })?.tahminler[0].olay).toBeNull();
    // Sözleşme probu (T9 `sozlesme`): parite girdisi coin koduna iner, adımlar tamsayı gider.
    const sz = f.sozlesme;
    expect(S.liste(sz.A_SYMS)).toEqual(['BTC', 'ETH', 'SOL']);
    expect(S.kilitGovdesi({ a: sz.pariteGirdisi[0], b: sz.pariteGirdisi[1], onizleme: S.onizlemeDurumu(t9On('tam')), adim: sz.adimlar[0], sebep: null }))
      .toEqual({ a: 'BTC', b: 'PAXG', pencereMs: (t9On('tam') as { pencereMs: number }).pencereMs, tahminAdim: -20 });
  });

  it('önizleme hâli: veri · kalıcı hata hâli korur · 429/4xx sunucu satırı · öteki OFFLINE; tazeleme gün sınırı + 2 sn (≥ 5 sn)', () => {
    const o = onz('BTC', 'ETH', true, null)!;
    const h = S.onizlemeHali(S.BOS_ONIZLEME, { veri: o });
    expect(h).toEqual({ veri: o, okunamadi: false, sunucu: null });
    for (const tur of ['modulKapali', 'hesapGerekli', 'bulunamadi', 'seferKapali'] as const) expect(S.onizlemeHali(h, { hata: { tur } })).toBe(h);
    expect(S.onizlemeHali(h, { hata: { tur: 'sinirli' } })).toEqual({ veri: null, okunamadi: false, sunucu: 'sinirli' });
    expect(S.onizlemeHali(h, { hata: { tur: 'istekReddi' } })).toEqual({ veri: null, okunamadi: false, sunucu: 'istekReddi' });
    expect(S.onizlemeHali(h, { hata: { tur: 'ulasilamadi' } })).toEqual({ veri: null, okunamadi: true, sunucu: null });
    expect(tazelemeMs(1_000_000, 86_400_000, 1_000_000 + 86_400_000 - 1_000)).toBe(5_000);
    expect(tazelemeMs(1_000_000, 86_400_000, 1_000_000)).toBe(86_402_000);
  });

  it('sunum biçimleri EN + TR (oyun yüzeyi r · çift · bölge · alt satır)', () => {
    dilde('en');
    expect([S.r(0.62), S.r(-0.41), S.r(0), S.r(null), S.cift('BTC', 'PAXG'), S.bolgeMetni('TERS'), S.bolgeMetni(null)]).toEqual(['+0.62', '-0.41', '0.00', '—', 'BTC/PAXG', EN['sk.train.p10.bolge.TERS'], '—']);
    expect([S.bolgeRolu('BIRLIKTE'), S.bolgeRolu('TERS'), S.bolgeRolu('GEVSEK'), S.bolgeRolu(null)]).toEqual(['veri', 'zarar', 'soluk', 'soluk']);
    const g = S.gorunurDurumu(t9G('karisik'))!;
    const bek = g.tahminler.find(x => x.st === 'bekliyor')!;
    const vd = g.tahminler.find(x => x.st === 'void')!;
    expect(S.tahminAltMetni(bek, 10)).toBe(EN['sk.train.p10.bekliyor'].replace('%1$@', `${bek.a}/${bek.b}`).replace('%2$@', String(bek.deneme)).replace('%3$@', '10'));
    expect(S.tahminAltMetni(bek, null)).toContain('—');
    expect(S.tahminAltMetni(vd, 10)).toBe(EN['sk.train.p10.voidSeri'].replace('%@', S.eksikMetni(vd)));
    dilde('tr');
    expect([S.r(0.62), S.r(-0.41), S.bolgeMetni('BIRLIKTE')]).toEqual(['+0,62', '-0,41', TR['sk.train.p10.bolge.BIRLIKTE']]);
    dilde('en');
  });
});

// ── T2 · karne = iOS karne nöbetinin kâhini ───────────────────────────────

type Durum = { ad: string; karne: HamNesne };
const karneFiksturu = () => JSON.parse(git(IOS, 'tools/numbers/sk_p10_karne_fikstur.json')!) as { durumlar: Durum[] };
const serverKatalog = (d: 'en' | 'tr'): Record<string, string> => {
  const out: Record<string, string> = {};
  const yuru = (o: Record<string, unknown>, on: string) => {
    for (const [a, b] of Object.entries(o)) {
      if (b && typeof b === 'object') yuru(b as Record<string, unknown>, `${on}${a}.`);
      else out[on + a] = b as string;
    }
  };
  yuru(JSON.parse(git(SERVER, `src/content/sk/i18n/${d}/train.json`)!), '');
  return out;
};
const kahin = (): { K: Array<Record<string, unknown>>; TR: Record<string, Record<string, unknown>> } => {
  const src = git(IOS, 'tools/numbers/sk_p10_karne_guard.py')!;
  const kod = src.slice(src.indexOf('SUTUNLAR = '), src.indexOf('\n', src.indexOf('SUTUNLAR = '))) + '\n' + src.slice(src.indexOf('def q('), src.indexOf('\ndef yol('));
  const girdi = JSON.stringify({ k: karneFiksturu().durumlar.map(x => x.karne), en: serverKatalog('en') });
  const r = spawnSync('python3', ['-I', '-c', `import json, sys\nfrom datetime import datetime, timezone\nfrom decimal import Decimal, ROUND_HALF_UP\n${kod}\n${src.slice(src.indexOf('TR_ELLE = {'), src.indexOf('\n\n\n', src.indexOf('TR_ELLE = {')))}\nG = json.loads(sys.stdin.read())\nprint(json.dumps({"K": [kahin(k, G["en"]) for k in G["k"]], "TR": TR_ELLE}))`], { encoding: 'utf8', input: girdi });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};
const h = (x: S.Hucre | null) => (x === null ? null : [x.metin, x.rol]);
/** RN karnesi → kâhinin biçimi. `simdi` = durumun en son kilidi (iOS probe: o gün «bugün»). */
const kanon = (k: HamNesne) => {
  const ts = ((k.tur as HamNesne | undefined)?.tahminler as Array<{ kilitMs: number }> | undefined) ?? [];
  const simdi = ts.reduce((m, x) => Math.max(m, x.kilitMs), 0);
  const a = S.kare4(k, simdi, 'UTC');
  const b = S.kare5(k);
  return {
    kare4: {
      tablo: a.tablo.map(s => [s.cift, s.degerler.map(h)]), tabloBos: a.tabloBos, turRozeti: a.turRozeti,
      defter: a.defter.map(s => [s.saat, s.cift, h(s.deger), h(s.sonuc), s.void]), defterBos: a.defterBos, voidNotu: a.voidNotu,
      isabetOrani: h(a.isabetOrani), ortFark: h(a.ortFark), void: h(a.void),
    },
    kare5: {
      bitti: b.bitti, puanlanan: h(b.puanlanan), isabet: h(b.isabet), tembel: h(b.tembel), ortFark: h(b.ortFark), kisaUzaklik: h(b.kisaUzaklik),
      kazandi: h(b.kazandi), rozet: h(b.rozet), satir: b.satir,
    },
    tahminVar: S.tahminVar(k),
  };
};
const yol = (o: unknown, y: string): unknown =>
  y.split('.').reduce<unknown>((x, p) => {
    const m = /^(\w+)\[(\d+)\]$/.exec(p);
    const v = (x as Record<string, unknown>)[m ? m[1] : p];
    return m ? (v as unknown[])[Number(m[2])] : v;
  }, o);

describe('T2 kare 4–5 karne = iOS sk_p10_karne_guard kâhini', () => {
  afterEach(() => dilde('en'));
  olcumlu(iosVar && serverVar, 'iOS/Server')('9 durum EN (kâhin, Server kataloğu) · TR elle (TR_ELLE)', () => {
    const f = karneFiksturu();
    const { K, TR: T } = kahin();
    expect(f.durumlar.map(x => x.ad).sort()).toEqual(['ara', 'berabere', 'bos', 'kazanan', 'sifir', 'sure', 'ters', 'uzun', 'void']);
    f.durumlar.forEach((d, i) => expect([d.ad, kanon(d.karne)]).toEqual([d.ad, K[i]]));
    dilde('tr');
    for (const [ad, beklenen] of Object.entries(T)) {
      const d = f.durumlar.find(x => x.ad === ad)!;
      const g = kanon(d.karne);
      for (const [y, b] of Object.entries(beklenen)) expect([ad, y, yol(g, y)]).toEqual([ad, y, b]);
    }
  });

  it('K24 saat (aynı gün · dün EN/TR · yarın TR · İstanbul) · defterGorunur · tahminVar · sınır biçimleri · süre satırı', () => {
    const kilit = 1793898420000;
    dilde('en');
    expect([S.saatMetni(kilit, kilit + 3_600_000, 'UTC'), S.saatMetni(kilit, kilit + 86_400_000, 'UTC')]).toEqual(['17:07', 'Nov 5 17:07']);
    dilde('tr');
    expect([S.saatMetni(kilit, kilit + 86_400_000, 'UTC'), S.saatMetni(kilit + 86_400_000, kilit + 3_600_000, 'UTC'), S.saatMetni(kilit, kilit + 3_600_000, 'Europe/Istanbul')])
      .toEqual(['5 Kas 17:07', '6 Kas 17:07', '20:07']);
    dilde('en');
    expect([S.defterGorunur(true), S.defterGorunur(false), S.tahminVar(null), S.tahminVar({ tur: { tahminler: [] } }), S.tahminVar({ tur: { tahminler: [{}] } })]).toEqual([false, true, false, false, true]);
    // Pilot `rS` · `dec`: sıfıra yuvarlanan işaretsiz, tam yarım sıfırdan uzağa.
    const ornek = [0.004, -0.004, 0.005, -0.005, 0.125, -0.125, 1, -1, 0.995];
    expect(ornek.map(S.karneR)).toEqual(['0.00', '0.00', '+0.01', '-0.01', '+0.13', '-0.13', '+1.00', '-1.00', '+0.99']);
    expect(ornek.map(S.ondalik)).toEqual(['0.00', '0.00', '0.01', '-0.01', '0.13', '-0.13', '1.00', '-1.00', '0.99']);
    const sat = { anahtar: 'train:p10.sure.kapandi', degerler: { p1: { deger: 2, ondalik: 0 }, p2: { deger: 14, ondalik: 0 } } };
    expect(S.sureSatiri(sat)).toBe(EN['sk.train.p10.sure.kapandi'].replace('%1$@', '2').replace('%2$@', '14'));
    expect([S.sureSatiri({ ...sat, anahtar: 'train:p09.sure.kapandi' }), S.sureSatiri({ ...sat, degerler: {} }), S.sureSatiri(null)]).toEqual([null, null, null]);
    expect(S.kare5({ tur: { olculen: 0, boyu: 1 } }).satir).toBe(EN['sk.train.p10.karne.bos#one'].replace('%1$@', '1'));
    expect(S.kare5({}).satir).toBe(EN['sk.train.p10.karne.bos#other'].replace('%1$@', '—'));
  });
});

// ── T3 · Server ───────────────────────────────────────────────────────────

const sunucuDersi = () => JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p10.json')!) as { kalip: string; durum: string; sabitler: DersDetay['sabitler'] };
const SABITLER_YEDEK: DersDetay['sabitler'] = {
  IVMS: { deger: 86400000 }, NMAX: { deger: 120 }, PENCERELER: { deger: '15,30,90,120' }, STEP: { deger: 0.05 }, ROUND: { deger: 5 },
  A_SYMS: { deger: 'BTC,ETH,SOL' }, B_SYMS: { deger: 'ETH,SOL,JUP,PAXG' }, DENEME_TAVANI: { deger: 10 },
} as unknown as DersDetay['sabitler'];
const sabitler = () => (serverVar ? sunucuDersi().sabitler : SABITLER_YEDEK);

describe('T3 Server', () => {
  olcumlu(serverVar, 'Server')('P10 ikili denetimli (K3: RN_OYNANAN dışı); sabitler → kurulum; biri eksik → null', () => {
    const d = sunucuDersi();
    expect([d.kalip, d.durum]).toEqual(['ikili', 'denetimli']);
    expect(oynanirMi('ikili')).toBe(false);
    const k = ikiliKurulumu(d.sabitler)!;
    expect(k).toEqual({
      birinciler: ['BTC', 'ETH', 'SOL'], ikinciler: ['ETH', 'SOL', 'JUP', 'PAXG'], pencereler: [15, 30, 90, 120], step: 0.05, nmax: 120,
      ivms: 86_400_000, denemeTavani: 10, round: 5,
    });
    expect(S.turBoyu(d.sabitler)).toBe(5);
    for (const ad of ['STEP', 'NMAX', 'IVMS', 'A_SYMS', 'B_SYMS']) {
      const c = { ...d.sabitler } as Record<string, unknown>;
      delete c[ad];
      expect([ad, ikiliKurulumu(c as DersDetay['sabitler'])]).toEqual([ad, null]);
    }
    // P10 KUYRUK K7: sürgü sınırı Server `adimSiniri = Math.round(1 / STEP)` aynası.
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')!;
    expect(S.adimSiniri(k.step)).toBe(20);
    expect(sema).toMatch(/IKILI_KILIT_NEDENLERI = \['AYNI_COIN', 'BEKLEYEN_VAR', 'TUR_DOLU', 'OFFLINE'\] as const/);
    expect(sema).toMatch(/IKILI_RED_NEDENLERI = \['LISTE_DISI', 'AYNI_COIN', 'ADIM', 'BEKLEYEN_VAR', 'TUR_DOLU'\] as const/);
    expect([...S.KILIT_NEDENLERI]).toEqual(['AYNI_COIN', 'BEKLEYEN_VAR', 'TUR_DOLU', 'OFFLINE']);
  });

  olcumlu(serverVar && iosVar, 'iOS/Server')('kilit gövdesi = IkiliKararGovdesi alanları; hata sınıfları (T9 `hata`) + `dersle`', () => {
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')!;
    const i = sema.indexOf('IkiliKararGovdesiSemasi');
    const govdeSemasi = sema.slice(i, sema.indexOf('});', i));
    const g = S.kilitGovdesi({ a: 'BTC', b: 'PAXG', onizleme: S.onizlemeDurumu(t9On('tam')), adim: 3, sebep: null })!;
    for (const alan of Object.keys(g)) expect([alan, govdeSemasi.includes(`${alan}:`)]).toEqual([alan, true]);
    for (const x of t9().hata) {
      // iOS T9: `sinifla` önce P04 adını dener (TUR_DOLU ortak) — `dersle` ikili dersinde P10 satırına çevirir.
      const s = hataSinifla({ status: x.status, code: x.govde.code, details: x.govde.details });
      const adi = (e: TrainHatasi) => ('neden' in e && e.neden ? `${e.tur}.${e.neden}` : e.tur);
      expect([x.ad, adi(s)]).toEqual([x.ad, x.beklenen]);
      if (s.tur === 'bolgeReddi' && s.neden === 'TUR_DOLU') expect(adi(dersle(s, { kalip: 'ikili', sabitler: {} }))).toBe('ikiliReddi.TUR_DOLU');
    }
  });
});

// ── T4 · görünüm ──────────────────────────────────────────────────────────

const SIMDI = 1793883720000;
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P10', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: 1, bitenTur: 0, acildi: '2026-11-05T08:00:00.000Z', bitti: null,
  turlar: [], karne: null, siradakiTur: null, ...o,
} as Sefer);
const turOf = (g: unknown, o: Partial<Tur> = {}): Tur => ({ id: 'tur1', kalip: 'ikili', sembol: 'BTCUSDT', aralik: '—', sira: 1, durum: 'ACIK', gorunurDurum: g, ...o } as unknown as Tur);
const dersOf = (): DersDetay => ({
  id: 'P10', kalip: 'ikili', sabitler: sabitler(),
  sonucCumleleri: { 'sk.train.p10.olay.olculdu.isabet': EN['sk.train.p10.olay.olculdu.isabet'] },
} as unknown as DersDetay);
type Kur = { tur?: Tur | null; onizlemeCevabi?: (s: OnizlemeSorgusu) => unknown; onizlemeHatasi?: TrainHatasi; turAc?: () => Promise<TrainHatasi | null>; sefer?: Partial<Sefer> };
const kur = async (o: Kur = {}) => {
  const turlar: HamNesne[] = [];
  const sorgular: OnizlemeSorgusu[] = [];
  let yenile = 0;
  const tur = o.tur ?? null;
  const yap = (tr: Tur | null): KalipBaglami => ({
    ders: dersOf(), sefer: seferOf({ turlar: tr ? [tr] : [], ...o.sefer }), tur: tr,
    turAc: async k => { turlar.push(k); return o.turAc ? o.turAc() : null; },
    kararVer: async () => null,
    okumaHatasi: null, yenidenSor: () => { yenile++; }, etkin: true, gorunurDurum: tr?.gorunurDurum ?? null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown, sorgu?: OnizlemeSorgusu) => {
      sorgular.push(sorgu ?? {});
      if (o.onizlemeHatasi) return { hata: o.onizlemeHatasi };
      const v = coz((o.onizlemeCevabi ?? (s => ({ ...t9On('tam'), a: s.a, b: s.b })))(sorgu ?? {}));
      return v === null ? { hata: { tur: 'ulasilamadi' } } : { veri: v };
    }) as unknown as KalipBaglami['onizleme'],
  });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipIkili baglam={yap(tur)} />); });
  const guncelle = async (tr: Tur | null) => { await act(async () => { r.update(<KalipIkili baglam={yap(tr)} />); }); };
  return { r, turlar, sorgular, yenile: () => yenile, guncelle };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const yazi = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => {
  const d = r.root.findAll(n => n.props.testID === id && (n.type as unknown) === 'Text')[0];
  const c = d.props.children;
  return Array.isArray(c) ? c.join('') : (c as string);
};
const prop = (r: ReactTestRenderer.ReactTestRenderer, id: string, ad: string) => r.root.findAll(n => n.props.testID === id && n.props[ad] !== undefined)[0].props[ad];
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && (typeof x.props.onPress === 'function' || typeof x.props.onPressIn === 'function'))[0];
  await act(async () => { (n.props.onPressIn ?? n.props.onPress)(); await Promise.resolve(); await Promise.resolve(); });
};
const sec = async (r: ReactTestRenderer.ReactTestRenderer, id: string, c: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.sec === 'function')[0];
  await act(async () => { n.props.sec(c); await Promise.resolve(); await Promise.resolve(); });
};
const kaydir = async (r: ReactTestRenderer.ReactTestRenderer, l: number) => {
  const n = r.root.findAll(x => x.props.testID === 'p10-kaydirici' && typeof x.props.degisiyor === 'function')[0];
  await act(async () => { n.props.degisiyor(l); n.props.birakildi(l); await Promise.resolve(); });
};

describe('T4 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers({ now: SIMDI }); dilde('en'); (fx.eylem as jest.Mock).mockClear(); (fx.sistem as jest.Mock).mockClear(); });
  afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); dilde('en'); });
  const hazir = iosVar;

  olcumlu(hazir, 'iOS')('çift yok → sayaç 0/5 · PICK A PAIR · ölçüm kapalı · boş defter kapısı; çift → önizleme sorgusu, iki çizgi, kilit akışı', async () => {
    const { r, sorgular, turlar } = await kur();
    expect([yazi(r, 'p10-sayac-tur'), yazi(r, 'p10-sayac-sonCift'), yazi(r, 'p10-sayac-sonOlcum')]).toEqual(['0/5', '—', '—']);
    expect(yazi(r, 'p10-grafik-satiri')).toBe(EN['sk.train.p10.ciftSec']);
    expect(yazi(r, 'p10-sebep')).toBe(EN['sk.train.p10.ciftSec']);
    expect(yazi(r, 'p10-olcum-kapali')).toBe(EN['sk.train.p10.olcumKapali']);
    expect(prop(r, 'p10-kilitle', 'acik')).toBe(false);
    expect(sorgular).toHaveLength(0);
    // Boş defter kapısı birinci listenin ilk coinini seçer; ikinci coin oyuncunun.
    await bas(r, 'p10-bos-kapi');
    expect(prop(r, 'p10-a', 'secili')).toBe('BTC');
    // Kapı yalnız çift seçilmemişken (iOS `seferAcik && a == nil`).
    expect(say(r, 'p10-bos-kapi')).toBe(0);
    expect(prop(r, 'p10-b', 'kapali')).toEqual(['BTC']);
    expect(sorgular).toHaveLength(0);
    await sec(r, 'p10-b', 'PAXG');
    expect(sorgular).toEqual([{ a: 'BTC', b: 'PAXG' }]);
    expect(say(r, 'p10-iki-cizgi')).toBe(1);
    // `etiket` rolü büyük harf çizer (SkYazi; iOS `.etiket`).
    expect(yazi(r, 'p10-pencere-tarihi')).toBe(EN['sk.train.p10.pencereTarihi'].replace('%1$@', '2026-07-08').replace('%2$@', '2026-11-04').replace('%3$@', '120').toUpperCase());
    expect(yazi(r, 'p10-acildi')).toBe(EN['sk.train.p10.acildi'].replace('%1$@', 'BTC/PAXG').replace('%2$@', S.saat(1793883720000)).toUpperCase());
    // Fiyat hanesi tablonun (KARAR 154 · X192): beklenen hane işlevinden, sabit dize değil.
    expect(yazi(r, 'p10-fiyat')).toBe(`BTC ${fiyatDolar(77425.1, 'en')} · PAXG ${fiyatDolar(2.41, 'en')}`);
    expect(yazi(r, 'p10-sebep')).toBe(EN['sk.train.p10.surguyuKaydir']);
    expect(yazi(r, 'p10-tahmin')).toBe('—');
    expect(prop(r, 'p10-kilitle', 'acik')).toBe(false);
    expect([prop(r, 'p10-kaydirici', 'min'), prop(r, 'p10-kaydirici', 'max')]).toEqual([-20, 20]);
    await kaydir(r, -7);
    expect(yazi(r, 'p10-tahmin')).toBe('-0.35');
    expect(prop(r, 'p10-kilitle', 'acik')).toBe(true);
    await bas(r, 'p10-kilitle');
    expect(turlar).toEqual([{ a: 'BTC', b: 'PAXG', pencereMs: (t9On('tam') as { pencereMs: number }).pencereMs, tahminAdim: -7 }]);
    // Kabul → yeni tahmin yeni dokunuş ister; önizleme baştan sorulur.
    expect(yazi(r, 'p10-tahmin')).toBe('—');
    expect(sorgular.length).toBe(2);
  });

  olcumlu(hazir, 'iOS')('iki çizgi: dikeyler 15/30/90 sunucunun bar zamanında; ölçek pay en az 0,5; geçersiz seri çizilmez', async () => {
    const o = S.onizlemeDurumu(t9On('tam'))!;
    const s = o.seri!;
    const ol = ikiCizgiOlcegi(s, 300, 200)!;
    expect([ol.x(s.t[0]), ol.x(s.t[s.t.length - 1])]).toEqual([0, 300]);
    const d = S.dikeyler(s.t, [15, 30, 90, 120]);
    expect(d.map(x => x.zamanMs)).toEqual([s.t[s.t.length - 15], s.t[s.t.length - 30], s.t[s.t.length - 90]]);
    const duz = ikiCizgiOlcegi({ t: [0, 1], a: [100, 100], b: [100, 100] }, 100, 100)!;
    expect([duz.y(100.5), duz.y(99.5)]).toEqual([0, 100]);
    expect(ikiCizgiOlcegi({ t: [0, 1], a: [1], b: [1, 2] }, 100, 100)).toBeNull();
    expect(ikiCizgiOlcegi({ t: [1, 1], a: [1, 1], b: [1, 1] }, 100, 100)).toBeNull();
  });

  olcumlu(hazir, 'iOS')('ara hâller: aynı coin seçilemez · eksik seri yükleniyor · OFFLINE amber + sürgü kilitli · sunucu nedeni · 429 · LOCKING… · PENCERE_ESKI · ret', async () => {
    const eksik = await kur({ onizlemeCevabi: s => ({ ...t9On('eksikB'), a: s.a, b: s.b }) });
    await sec(eksik.r, 'p10-a', 'BTC');
    await sec(eksik.r, 'p10-b', 'JUP');
    expect(yazi(eksik.r, 'p10-grafik-satiri')).toBe(EN['sk.train.p10.yukleniyor']);
    expect(say(eksik.r, 'p10-iki-cizgi')).toBe(0);
    const off = await kur({ onizlemeCevabi: s => ({ ...t9On('offline'), a: s.a, b: s.b }) });
    await sec(off.r, 'p10-a', 'BTC');
    await sec(off.r, 'p10-b', 'JUP');
    expect(yazi(off.r, 'p10-grafik-satiri')).toBe(EN['sk.train.p10.offline']);
    expect(yazi(off.r, 'p10-sebep')).toBe(EN['sk.train.p10.offline']);
    expect(prop(off.r, 'p10-kaydirici', 'acik')).toBe(false);
    expect(yazi(off.r, 'p10-fiyat')).toBe('BTC — · JUP —');
    const ag = await kur({ onizlemeHatasi: { tur: 'ulasilamadi' } });
    await sec(ag.r, 'p10-a', 'BTC');
    await sec(ag.r, 'p10-b', 'JUP');
    expect(yazi(ag.r, 'p10-sebep')).toBe(EN['sk.train.p10.offline']);
    // Başka çiftin önizlemesi (cevap eski çift için) çizilmez: yükleniyor satırı, iki çizgi yok.
    const eski = await kur({ onizlemeCevabi: () => ({ ...t9On('tam'), a: 'BTC', b: 'JUP' }) });
    await sec(eski.r, 'p10-a', 'BTC');
    await sec(eski.r, 'p10-b', 'ETH');
    expect([say(eski.r, 'p10-iki-cizgi'), yazi(eski.r, 'p10-grafik-satiri')]).toEqual([0, EN['sk.train.p10.yukleniyor']]);
    const dolu = await kur({ onizlemeCevabi: s => ({ ...t9On('turDolu'), a: s.a, b: s.b }) });
    await sec(dolu.r, 'p10-a', 'BTC');
    await sec(dolu.r, 'p10-b', 'JUP');
    await kaydir(dolu.r, 2);
    expect(yazi(dolu.r, 'p10-sebep')).toBe(EN['sk.train.p10.kilit.TUR_DOLU']);
    expect(prop(dolu.r, 'p10-kilitle', 'acik')).toBe(false);
    const sin = await kur({ onizlemeHatasi: { tur: 'sinirli' } });
    await sec(sin.r, 'p10-a', 'BTC');
    await sec(sin.r, 'p10-b', 'JUP');
    expect(yazi(sin.r, 'p10-sunucu')).toBe(EN['errors.backend.rateLimited']);
    expect(say(sin.r, 'p10-sebep')).toBe(0);
    // LOCKING… + PENCERE_ESKI: tuş meşgulken kapalı, cevapta satır, sürgü korunur, önizleme tazelenir.
    let coz!: (h: TrainHatasi | null) => void;
    const k = await kur({ turAc: () => new Promise(res => { coz = res; }) });
    await sec(k.r, 'p10-a', 'ETH');
    await sec(k.r, 'p10-b', 'SOL');
    await kaydir(k.r, 12);
    await bas(k.r, 'p10-kilitle');
    expect([metin(k.r).includes(EN['sk.train.p10.kilitleniyor']), prop(k.r, 'p10-kilitle', 'acik')]).toEqual([true, false]);
    expect(prop(k.r, 'p10-a', 'acik')).toBe(false);
    await act(async () => { coz({ tur: 'pencereEski' }); await Promise.resolve(); await Promise.resolve(); });
    expect(metin(k.r)).toContain(EN['sk.train.hata.PENCERE_ESKI']);
    expect(yazi(k.r, 'p10-tahmin')).toBe('+0.60');
    expect(k.sorgular.length).toBe(2);
    // Aynı coin istemcide: ikinci listede birincinin coini kapalı.
    expect(prop(k.r, 'p10-b', 'kapali')).toEqual(['ETH']);
    // 400 ret (AYNI_COIN) zarar rengiyle; CAMPAIGN_CLOSED → oynatıcı yeniden sorar.
    const ret = await kur({ turAc: async () => ({ tur: 'ikiliReddi', neden: 'BEKLEYEN_VAR' }) });
    await sec(ret.r, 'p10-a', 'BTC');
    await sec(ret.r, 'p10-b', 'ETH');
    await kaydir(ret.r, 1);
    await bas(ret.r, 'p10-kilitle');
    expect(metin(ret.r)).toContain(EN['sk.train.p10.kilit.BEKLEYEN_VAR']);
    // TUR_DOLU P04 adıyla gelir (`sinifla`), ikili dersinde P10 satırına çevrilir (`dersle`).
    const dolu2 = await kur({ turAc: async () => ({ tur: 'bolgeReddi', neden: 'TUR_DOLU' }) });
    await sec(dolu2.r, 'p10-a', 'BTC');
    await sec(dolu2.r, 'p10-b', 'ETH');
    await kaydir(dolu2.r, 1);
    await bas(dolu2.r, 'p10-kilitle');
    expect(metin(dolu2.r)).toContain(EN['sk.train.p10.kilit.TUR_DOLU']);
    const kapali = await kur({ turAc: async () => ({ tur: 'seferKapali' }) });
    await sec(kapali.r, 'p10-a', 'BTC');
    await sec(kapali.r, 'p10-b', 'ETH');
    await kaydir(kapali.r, 1);
    await bas(kapali.r, 'p10-kilitle');
    expect(kapali.yenile()).toBe(1);
  });

  olcumlu(hazir, 'iOS')('görünür durum: sayaç · ölçüm alanı · defter (en yeni üstte, bekliyor/VOID/ölçüldü) · BEKLEYEN_VAR · olay tostu + ses EN + TR', async () => {
    const g = t9G('karisik');
    const gd = S.gorunurDurumu(g)!;
    const { r, guncelle } = await kur({ tur: turOf(g) });
    const odak = S.odak(gd.tahminler)!;
    expect(yazi(r, 'p10-sayac-tur')).toBe(`${gd.sayac.olculen}/${gd.sayac.boyu}`);
    const satirlar = r.root.findAll(n => typeof n.props.testID === 'string' && /^p10-tahmin-\d+$/.test(n.props.testID) && typeof n.type === 'string').map(n => n.props.testID);
    expect(satirlar).toEqual([...gd.tahminler].sort((x, y) => y.n - x.n).map(x => `p10-tahmin-${x.n}`));
    for (const x of gd.tahminler) expect(yazi(r, `p10-tahmin-${x.n}-alt`)).toBe(S.tahminAltMetni(x, 10));
    if (odak.olcum) {
      expect(yazi(r, 'p10-r15')).toBe(S.r(odak.olcum.r15));
      expect(yazi(r, 'p10-bolge')).toBe(S.bolgeMetni(odak.bolge));
    } else expect(say(r, 'p10-olcum-kapali')).toBe(1);
    await sec(r, 'p10-a', 'BTC');
    await sec(r, 'p10-b', 'ETH');
    await kaydir(r, 1);
    if (gd.tahminler.some(x => x.st === 'bekliyor')) expect(yazi(r, 'p10-sebep')).toBe(EN['sk.train.p10.kilit.BEKLEYEN_VAR']);
    // Olay: bekliyor → ölçüldü (isabet) bir kez tost + win sesi; açılışta olay yok.
    expect(fx.eylem).not.toHaveBeenCalled();
    const bek = gd.tahminler.find(x => x.st === 'bekliyor');
    if (bek) {
      const olay = { anahtar: 'train:p10.olay.olculdu.isabet', degerler: { p1: { tur: 'sayi', deger: bek.n, ondalik: 0 }, p2: { tur: 'metin', deger: `${bek.a} · ${bek.b}`, ondalik: 0 } } };
      const yeni = { ...(g as Record<string, unknown>), tahminler: (g as { tahminler: Array<Record<string, unknown>> }).tahminler.map(x => x.id === bek.id
        ? { ...x, st: 'olculdu', isabet: true, olcum: { r15: 0.5, r30: 0.5, r90: 0.5, r120: 0.5, ort: 0.5 }, bolge: 'GEVSEK', fark: 0.1, olay } : x) };
      await guncelle(turOf(yeni));
      expect(fx.eylem).toHaveBeenCalledWith('win', 'success');
      expect(metin(r)).toContain(EN['sk.train.p10.olay.olculdu.isabet'].replace('%1$@', String(bek.n)).replace('%2$@', `${bek.a} · ${bek.b}`));
      await guncelle(turOf(yeni));
      expect(fx.eylem).toHaveBeenCalledTimes(1);
    }
    dilde('tr');
    const tr = await kur({ tur: turOf(t9G('ters')) });
    expect(yazi(tr.r, 'p10-bolge')).toBe(TR['sk.train.p10.bolge.TERS']);
    expect(yazi(tr.r, 'p10-ortalama')).toBe('-0,61');
    expect(yazi(tr.r, 'p10-fark')).toBe('0,39');
    expect(yazi(tr.r, 'p10-sayac-sonOlcum')).toBe('-0,61');
    expect(yazi(tr.r, 'p10-sayac-sonCift')).toBe('BTC/PAXG');
  });

  olcumlu(hazir, 'iOS')('sefer bitti: kalıp yalnız sayaç + ölçüm + defter (seçici ve kilit yok); STEP yoksa iskelet', async () => {
    const { r } = await kur({ tur: turOf(t9G('ters'), { durum: 'KAPANDI' } as Partial<Tur>), sefer: { durum: 'BITTI' } as Partial<Sefer> });
    expect([say(r, 'p10-cift'), say(r, 'p10-kilit'), say(r, 'p10-sayac'), say(r, 'p10-olcum')]).toEqual([0, 0, 1, 1]);
    let iskelet!: ReactTestRenderer.ReactTestRenderer;
    const c = { ...sabitler() } as Record<string, unknown>;
    delete c.STEP;
    const baglam = { ders: { ...dersOf(), sabitler: c }, sefer: seferOf(), tur: null } as unknown as KalipBaglami;
    await act(async () => { iskelet = ReactTestRenderer.create(<KalipIkili baglam={baglam} />); });
    expect(say(iskelet, 'train-kalip-iskelet')).toBe(1);
  });

  olcumlu(iosVar, 'iOS')('karne bölümü: sefer sürerken defter yok (Z1), bitince var; gold çipi; EN + TR', async () => {
    const f = karneFiksturu();
    const karne = (ad: string) => f.durumlar.find(x => x.ad === ad)!.karne;
    const ciz = async (ad: string, durum: string, odul?: Sefer['odul']) => {
      let r!: ReactTestRenderer.ReactTestRenderer;
      await act(async () => { r = ReactTestRenderer.create(<P10Karnesi ders={dersOf() as never} sefer={seferOf({ durum, odul } as Partial<Sefer>)} karne={karne(ad)} simdiMs={SIMDI} />); });
      return r;
    };
    const acik = await ciz('ara', 'ACIK');
    expect([say(acik, 'p10-karne-tur-rozeti'), say(acik, 'p10-tablo')]).toEqual([0, 1]);
    expect(yazi(acik, 'p10-karne-satir')).toBe(S.kare5(karne('ara')).satir);
    const bitti = await ciz('kazanan', 'BITTI', { gold: 40 } as Sefer['odul']);
    expect(metin(bitti)).toContain('"5/5"');
    expect(yazi(bitti, 'p10-karne-kazandi')).toBe(EN['sk.train.p10.karne.evet']);
    expect(metin(bitti)).toContain('+40');
    const v = await ciz('void', 'BITTI');
    expect(yazi(v, 'p10-karne-void-notu')).toBe(EN['sk.train.p10.voidAciklama']);
    dilde('tr');
    const s = await ciz('sure', 'BITTI');
    expect(yazi(s, 'p10-karne-satir')).toBe('Tur 2/5 ölçülen tahminle kapandı: 14 gündür yeni tahmin yok. Daily Streak vermez.');
  });

  it('şerit (TrainTurDurumu): ikili turda etiket = oynanan çift, sayaç = sunucunun olculen/boyu; tur yokken 0 / ROUND; çözülemezse «—»', async () => {
    const gorunur = gorunurHam([tahminHam('t1', 1, 'olculdu', true, 'BTC', 'PAXG')], { a: 'BTC', b: 'PAXG' });
    const ciz = async (tur: Tur | null, boyu: number | null | undefined) => {
      let r!: ReactTestRenderer.ReactTestRenderer;
      await act(async () => { r = ReactTestRenderer.create(<TrainTurDurumu sefer={seferOf({ hedefTur: 1 })} tur={tur} hata={null} sureDoldu={() => undefined} ikiliTurBoyu={boyu} />); });
      return metin(r);
    };
    const m = await ciz(turOf(gorunur), 5);
    expect(m).toContain(EN['sk.train.durum.turSayaci'].replace('%1$@', '1').replace('%2$@', '5'));
    expect(m).toContain('BTC/PAXG');
    expect(m).not.toContain('BTCUSDT');
    expect(await ciz(null, 5)).toContain(EN['sk.train.durum.turSayaci'].replace('%1$@', '0').replace('%2$@', '5'));
    expect(await ciz(turOf({ bozuk: true }), 5)).toContain(EN['sk.train.durum.turSayaci'].replace('%1$@', '—').replace('%2$@', '—'));
    // Başka ders: eski davranış (hedef tur sayacı).
    const p = await ciz(turOf({}, { kalip: 'rejim', sembol: 'BTCUSDT', aralik: '15m' } as Partial<Tur>), undefined);
    expect(p).toContain(EN['sk.train.durum.turSayaci'].replace('%1$@', '1').replace('%2$@', '1'));
  });
});

// ── T5 · doktrin ──────────────────────────────────────────────────────────

describe('T5 doktrin', () => {
  it('P10 dosyalarında istek yolu, toUpperCase, literal renk, istemci korelasyon hesabı yok', () => {
    for (const y of ['kalip/KalipIkili.tsx', 'kalip/ikili/sunum.ts', 'kalip/ikili/P10Parcalar.tsx']) {
      const s = fs.readFileSync(path.join(D, y), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([y, /apiClient|\/sk\/train|fetch\(/.test(s)]).toEqual([y, false]);
      expect([y, /toUpperCase/.test(s)]).toEqual([y, false]);
      expect([y, /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(s)]).toEqual([y, false]);
      expect([y, /Math\.sqrt|pearson|korelasyon\(/i.test(s)]).toEqual([y, false]);
    }
  });
});

// ── T6 · kayıt satırları ──────────────────────────────────────────────────

describe('T6 kayıt', () => {
  it('ikili kayıtlı (KalipIkili) · karne bölümü P10 bağlı · RN_OYNANAN dışı (denetimli, K3)', () => {
    expect(KALIP_KAYDI.ikili).toBe(KalipIkili);
    expect(KALIP_KARNELERI.P10).not.toBeNull();
    expect(oynanirMi('ikili')).toBe(false);
  });
  it('oynatıcı kancaları (iOS SKDersOynatici :519 · :534 · :547): şerit ROUND sabiti · sefer sürerken karne · NEXT ROUND', () => {
    const s = fs.readFileSync(path.join(D, 'DersOynatici.tsx'), 'utf8');
    expect(s).toContain("ikiliTurBoyu={ders.kalip === 'ikili' ? ikiliTurBoyu(ders.sabitler) : undefined}");
    expect(s).toContain("|| (ders.kalip === 'ikili' && ikiliTahminVar(sefer.araKarne)) ? <TrainKarne sefer={sefer} tur={kapanan} ders={ders} />");
    expect(s).toContain("t(ders.kalip === 'ikili' ? 'sk.train.p10.sonrakiTur' : 'sk.train.eylem.yeniSefer')");
    expect(EN['sk.train.p10.sonrakiTur']).toBe('NEXT ROUND');
  });
});

const PROBE_SHA = '00afe7921752';
const SAF_SHA = '68698247f40c';
const KARNE_SAF_SHA = 'c23c0a7534ec';
