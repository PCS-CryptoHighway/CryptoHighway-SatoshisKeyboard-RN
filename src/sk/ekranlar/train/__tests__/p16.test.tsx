/**
 * R-16 · P16 `itki` «Impulse: four paths» (TRAIN-ESLIK dalga 2) — iOS `SKKalipItki` + `SKP16Parcalari` + `SKP16Karnesi`
 * ikizine ve Server'a çivili.
 *   I1 iOS probe'u (`sk_p16_itki_probe.swift`, `git show`): saf katmanın beklentileri iOS'un KENDİ girdisi ve KENDİ
 *      fikstürüyle (`sk_p16_t9_fikstur.json`, Server Zod'lu) — biçim · kip · sekme · ✓ eşikleri · son itkiler · sayaç · alt
 *      satır · tuş rolü · kapanış satırı · aralık sırası · karne kare 4–5 · bekleme. Beklenen dizeler probe kaynağında da var.
 *   I2 iOS kaynağı: dört yol sırası · istek gövdesi `{yol}` · kip önceliği · karne satır sırası · her `sk.train.p16.*` sözü.
 *   I3 Server: P16 `itki` + `denetimli` (K3: kayıt satırı yayında); sabitler; `ITKI_YOLLARI` = RN; karar gövdesi = `ItkiKarariSemasi`;
 *      iOS vitrin fikstürü (Server Zod'lu) RN okuyucularından geçer.
 *   I4 görünüm (iOS vitrin fikstürü, 8 hâl): bekleme · çağrı (geri sayım, çubuk, dört tuş, gövde `{yol}`, 409 tek satır) ·
 *      seçildi (donmuş, tuşlar kapalı) · ısınma · ÇEVRİMDIŞI · grafik katmanları · TR · karne ara/biten + piyasa.
 *   I5 doktrin + kayıt: istek yolu yok, `* 100` yok; P16 karne bölümü bağlı; START kapalı (denetimli).
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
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

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../kalip/itki/sunum';
import { KalipItki } from '../kalip/KalipItki';
import { P16Karnesi, sonTurYeri, voidSebepleri } from '../kalip/itki/P16Parcalar';
import { gorunurOku, izlemeOku, karneOku, onizlemeOku, sonucOku } from '../tipler/itki';
import type { KalipBaglami } from '../kalip/kayit';
import { KALIP_KAYDI, KalipIskeleti } from '../kalip/kayit';
import { dersOynanirMi, oynanirMi } from '../bicim';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import { ITKI_YOLLARI } from '../sozlesme/sunucu';
import type { TrainHatasi } from '../servis';
import type { DersDetay, HamNesne, Sefer } from '../tipler';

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
const PROBE = 'tools/numbers/sk_p16_itki_probe.swift';
const T9 = 'tools/numbers/sk_p16_t9_fikstur.json';
const VITRIN = 'tools/numbers/sk_p16_vitrin_fikstur.json';
type Ad<T> = Array<{ ad: string; yanit: T }>;
type T9F = { izleme: Ad<unknown>; gorunurDurum: Ad<unknown>; sonuc: Ad<unknown>; karne: Ad<Record<string, unknown>>; onizleme: Ad<unknown> };
const t9 = (): T9F => JSON.parse(git(IOS, T9)!);
const vaka = <T,>(l: Ad<T>, ad: string): T => l.find(x => x.ad === ad)!.yanit;
const RN_P16 = ['kalip/KalipItki.tsx', 'kalip/itki/sunum.ts', 'kalip/itki/P16Parcalar.tsx'].map(f => fs.readFileSync(path.join(D, f), 'utf8'));
const h = (metin: string, rol: S.KRol): S.Hucre => ({ metin, rol });
const B = S.BOS_HUCRE;

// ── I1 · iOS probe beklentileri ────────────────────────────────────────────

describe('I1 iOS sk_p16_itki_probe (saf katman, iOS fikstürü)', () => {
  beforeEach(() => dilde('en'));
  olcumlu(iosVar, 'iOS')(`beklenen dizeler iOS probe kaynağında (iOS ${IOS.ref})`, () => {
    const p = git(IOS, PROBE)!;
    for (const x of ['"ROUND 1 · 5/6"', '"13 · 3 COINS"', '"1.82x · 76%"', '"1,82x · %76"', '"2/4"', '"30%"', '"%30"', '"RETEST, GO · 3/6"',
      '"YES · beat the lazy pick"', '"NO · not above the lazy pick"', '.okunuyor(mum: 5)', '.karar(j: 7)', '"3/12"', '"12/12"', '0.5, "sayaç oranı ceil"']) {
      expect([x, p.includes(x)]).toEqual([x, true]);
    }
  });
  it('biçim: kat · gövde · ok · sayaç EN+TR', () => {
    expect([S.kat(1.5), S.govde(76.4), S.ok(1), S.ok(-1), S.ok(0), S.sayac(3, 12)]).toEqual(['1.50x', '76%', '↑', '↓', '', '3/12']);
    dilde('tr');
    expect([S.kat(2.35), S.govde(70)]).toEqual(['2,35x', '%70']);
  });
  it('kip önceliği: okuma düştü › çağrı › izleme null › ısınma › bekleme', () => {
    const k = (a: boolean, b: boolean, c: boolean, d: boolean) => S.kipSec({ okumaDustu: a, izlemeVar: b, seciliSatirVar: c, cagriVar: d });
    expect([k(true, true, true, true), k(false, false, false, true), k(false, false, false, false), k(false, true, false, false), k(false, true, true, false)])
      .toEqual(['cevrimdisi', 'cagri', 'cevrimdisi', 'isinma', 'bekleme']);
  });
  olcumlu(iosVar, 'iOS')('sekme: çağrı ↑ · kayıt 3/12 · seçimsiz puanlanan · ölçü EN+TR · ölçüsüz · M kıstırma; roller', () => {
    const f = t9();
    const kart = (ad: string): S.Kart => {
      const g = gorunurOku(vaka(f.gorunurDurum, ad))!;
      return { sembol: S.tam(0) && g.sym.replace('USDT', ''), yon: g.yon, secim: g.yol, mumSayisi: g.mumSayisi, kayitBekleniyor: g.kayitBekleniyor };
    };
    const kartlar = ['acik', 'secildi', 'secimsiz'].map(kart);
    const dolu = izlemeOku(vaka(f.izleme, 'dolu'))!;
    const btc = dolu.find(x => x.sembol === 'BTCUSDT')!.buMum;
    expect(S.sekme('BTC', kartlar, btc, 12)).toEqual({ tur: 'itki', ok: '↑' });
    expect(S.sekme('ETH', kartlar, null, 12)).toEqual({ tur: 'kayit', sayac: '3/12' });
    expect(S.sekme('SOL', kartlar, null, 12)).toEqual({ tur: 'mum', sayac: '6/12' });
    expect(S.sekme('BTC', [], btc, 12)).toEqual({ tur: 'olcu', metin: '1.82x · 76%' });
    expect(S.sekme('ETH', [], dolu.find(x => x.sembol === 'ETHUSDT')!.buMum, 12)).toEqual({ tur: 'yok' });
    expect(S.sekme('BTC', [{ sembol: 'BTC', yon: 1, secim: 'DOGRUDAN', mumSayisi: 15, kayitBekleniyor: false }], null, 12)).toEqual({ tur: 'mum', sayac: '12/12' });
    expect(['itki', 'mum', 'kayit', 'olcu', 'yok'].map(t => S.sekmeRolu({ tur: t } as S.Sekme))).toEqual(['amber', 'amber', 'amber', 'veri', 'soluk']);
    expect(S.sekmeSozu({ tur: 'kayit', sayac: '3/12' })).toBe('RECORD 3/12');
    dilde('tr');
    expect(S.sekme('BTC', [], btc, 12)).toEqual({ tur: 'olcu', metin: '1,82x · %76' });
  });
  olcumlu(iosVar, 'iOS')('bu mum ✓: ≥ RANGE_K · > VOL_K (kesin) · ≥ BODY_MIN; sabitsiz ✓ yok; ölçüsüz «—»; çağrı ölçüsü ✓\'siz', () => {
    expect(S.olcuSatirlari({ aralikBirim: 1.5, hacimKati: 1.0, govdeYuzdesi: 70 }, 1.5, 1.0, 0.7))
      .toEqual({ aralik: '1.50x', hacim: '1.00x', govde: '70%', aralikTik: true, hacimTik: false, govdeTik: true });
    const btc = izlemeOku(vaka(t9().izleme, 'dolu'))!.find(x => x.sembol === 'BTCUSDT')!.buMum;
    expect(S.olcuSatirlari(btc, null, null, null)).toEqual({ aralik: '1.82x', hacim: '2.35x', govde: '76%', aralikTik: false, hacimTik: false, govdeTik: false });
    expect(S.olcuSatirlari({ aralikBirim: 1.0, hacimKati: 0.9, govdeYuzdesi: 65 }, 1.5, 1.0, 0.7)).toMatchObject({ aralikTik: false, hacimTik: false, govdeTik: false });
    expect(S.olcuSatirlari(null, 1.5, 1.0, 0.7)).toMatchObject({ aralik: '—', hacim: '—', govde: '—' });
    const sec = gorunurOku(vaka(t9().gorunurDurum, 'secildi'))!;
    expect(S.cagriOlculeri(sec.ol)).toMatchObject({ aralik: '1.50x', hacim: '1.01x', govde: '100%' });
    dilde('tr');
    expect(S.olcuSatirlari(btc, 1.5, 1.0, 0.7)).toEqual({ aralik: '1,82x', hacim: '2,35x', govde: '%76', aralikTik: true, hacimTik: true, govdeTik: true });
  });
  olcumlu(iosVar, 'iOS')('son itkiler: üç sembol tek liste, en yeni üstte, ≤ 3; rol; j hücresi', () => {
    const dolu = izlemeOku(vaka(t9().izleme, 'dolu'))!;
    const tum = dolu.map(x => x.sonItkiler.map(S.itkiOku));
    const ekli = [...tum, [{ sembol: 'SOL', mumMs: 1762460000000, yon: -1, yol: 'DOGRUDAN', cagri: true, j: null }]];
    expect(S.sonItkiler(ekli).map(x => x.mumMs)).toEqual([1762470000000, 1762460000000, 1762380000000]);
    expect(S.sonItkiler([[], []])).toEqual([]);
    expect([S.itkiRolu(tum[0][0]), S.itkiRolu(tum[0][1]), S.itkiRolu({ sembol: 'SOL', mumMs: 0, yon: 1, yol: 'DOGRUDAN', cagri: true, j: null })]).toEqual(['soluk', 'soluk', 'metin']);
    expect([S.mumHucresi({ sembol: 'BTC', mumMs: 0, yon: 1, yol: 'DOGRUDAN', cagri: true, j: 3 }), S.mumHucresi({ sembol: 'BTC', mumMs: 0, yon: 1, yol: 'KARARSIZ', cagri: true, j: null })]).toEqual(['3', '—']);
  });
  it('sayaç oranı: ceil · 0 · 1 · CALL_S yok', () => {
    expect([S.sayacOrani(29.2, 60), S.sayacOrani(-3, 60), S.sayacOrani(90, 60), S.sayacOrani(10, null)]).toEqual([0.5, 0, 1, null]);
  });
  olcumlu(iosVar, 'iOS')('alt satır (Server görünür + sonuç) + rolü; tuş rolü; kapanış satırı; aralık sırası', () => {
    const f = t9();
    const g = (ad: string) => gorunurOku(vaka(f.gorunurDurum, ad))!;
    const s = (ad: string) => sonucOku(vaka(f.sonuc, ad))!;
    const a = (o: Partial<Parameters<typeof S.alt>[0]>) => S.alt({ secim: null, voidMu: false, voidSebep: null, sonucYol: null, isabet: null, mumSayisi: 0, kayitBekleniyor: false, ...o });
    expect(a({ secim: g('acik').yol })).toEqual({ tur: 'talimat' });
    expect(a({ secim: g('secildi').yol, mumSayisi: 3, kayitBekleniyor: true })).toEqual({ tur: 'kayit', secim: 'DINLENME' });
    expect(a({ secim: 'DINLENME', mumSayisi: 3 })).toEqual({ tur: 'puan', secim: 'DINLENME', mum: 3 });
    expect(a({ secim: g('secimsiz').yol })).toEqual({ tur: 'secimsiz' });
    expect(a({ secim: s('isabet').secim, sonucYol: s('isabet').yol, isabet: s('isabet').isabet })).toEqual({ tur: 'yol', secim: 'GERI_TEST', yol: 'GERI_TEST', isabet: true });
    expect(a({ secim: 'DOGRUDAN', sonucYol: 'KARARSIZ' })).toEqual({ tur: 'kararsiz', secim: 'DOGRUDAN' });
    expect(a({ secim: s('kararsiz-secimsiz').secim, sonucYol: s('kararsiz-secimsiz').yol })).toEqual({ tur: 'secimsiz' });
    expect([a({ secim: 'DOGRUDAN', voidMu: true, voidSebep: 'offline' }), a({ voidMu: true, voidSebep: 'nodata' }), a({ voidMu: true, voidSebep: 'closed' })])
      .toEqual([{ tur: 'void', sebep: 'offline' }, { tur: 'void', sebep: 'nodata' }, { tur: 'void', sebep: null }]);
    expect([S.altRolu({ tur: 'yol', secim: '', yol: '', isabet: true }), S.altRolu({ tur: 'yol', secim: '', yol: '', isabet: false }), S.altRolu({ tur: 'kararsiz', secim: '' }), S.altRolu({ tur: 'talimat' })])
      .toEqual(['veri', 'zarar', 'soluk', 'soluk']);
    expect(S.altSozu({ tur: 'yol', secim: 'GERI_TEST', yol: 'GERI_TEST', isabet: true }, 12)).toBe('You chose RETEST, GO · it went RETEST, GO · HIT');
    expect(S.altSozu({ tur: 'puan', secim: 'DINLENME', mum: 3 }, 12)).toBe('You chose REST, GO · scoring, candle 3/12');
    expect([S.tusRolu('DOGRUDAN', null, null), S.tusRolu('DOGRUDAN', null, 'DOGRUDAN'), S.tusRolu('GERI_TEST', 'GERI_TEST', 'GERI_TEST'), S.tusRolu('DOGRUDAN', 'DOGRUDAN', 'BASARISIZ'),
      S.tusRolu('BASARISIZ', 'DOGRUDAN', 'BASARISIZ'), S.tusRolu('DINLENME', 'DOGRUDAN', null), S.tusRolu('DOGRUDAN', 'YOK', 'KARARSIZ')])
      .toEqual(['secilebilir', 'secilebilir', 'secildiVeDogru', 'secildi', 'dogru', 'soluk', 'soluk']);
    const k = (o: Partial<Parameters<typeof S.kap>[0]>) => S.kap({ secim: 'DOGRUDAN', voidMu: false, voidSebep: null, sonucYol: null, j: null, mumSayisi: 0, kayitBekleniyor: false, m: 12, ...o });
    expect([k({ secim: null }), k({ secim: null, voidMu: true, voidSebep: 'offline' }), k({ voidMu: true, voidSebep: 'nodata' }), k({ voidMu: true, voidSebep: 'closed' }),
      k({ mumSayisi: 4, kayitBekleniyor: true }), k({ mumSayisi: 4 }), k({}), k({ mumSayisi: 12 }), k({ sonucYol: 'KARARSIZ', mumSayisi: 12 }),
      k({ secim: 'GERI_TEST', sonucYol: 'GERI_TEST', j: 3 }), k({ secim: 'YOK', sonucYol: 'DINLENME', j: 7 })])
      .toEqual([{ tur: 'kapanis' }, { tur: 'kapanis' }, { tur: 'void', sebep: 'nodata' }, { tur: 'void', sebep: null }, { tur: 'kayit' }, { tur: 'okunuyor', mum: 5 },
        { tur: 'okunuyor', mum: 1 }, { tur: 'okunuyor', mum: 12 }, { tur: 'kararsiz' }, { tur: 'karar', j: 3 }, { tur: 'karar', j: 7 }]);
    expect([S.aralikSirasi(1, 10, 20), S.aralikSirasi(-1, 10, 20)]).toEqual([[10, 20], [20, 10]]);
  });
  olcumlu(iosVar, 'iOS')('karne kare 4: Server ara karnesi + piyasa; PAY oranı; bozuk/eksik «—»; TR; tur rozeti; dipnotlar', () => {
    const ara = vaka(t9().karne, 'ara');
    const piyasa = { DOGRUDAN: 3, GERI_TEST: 1, DINLENME: 0, BASARISIZ: 6, KARARSIZ: 2, bekleyen: 1, piyasaPayi: { DOGRUDAN: 0.3, GERI_TEST: 0.1, DINLENME: 0, BASARISIZ: 0.6 }, piyasaToplam: 13 };
    const k4 = S.kare4(ara, piyasa, { turNo: 1, yer: 5 }, 6, ['nodata', 'offline']);
    expect(k4.secimSutunlari).toEqual(['YOUR PICK', 'N', 'HIT', 'MISS']);
    expect(k4.secimSatirlari).toEqual([
      [h('STRAIGHT ON', 'metin'), h('2', 'metin'), h('1', 'veri'), h('1', 'zarar')],
      [h('RETEST, GO', 'metin'), h('1', 'metin'), h('1', 'veri'), h('0', 'zarar')],
      [h('REST, GO', 'metin'), B, B, B],
      [h('FAILS', 'metin'), h('1', 'metin'), h('0', 'veri'), h('1', 'zarar')],
      [h('NO CHOICE', 'soluk'), h('1', 'soluk'), B, B],
    ]);
    expect(k4.ozet).toEqual([{ etiket: 'HIT RATE', deger: h('2/4', 'metin') }, { etiket: 'VOID · NO DATA', deger: h('1', 'soluk') }]);
    expect(k4.dipnotlar).toEqual([EN['sk.train.p16.void.nodata'], EN['sk.train.p16.void.offline'], EN['sk.train.p15.griSatir']]);
    expect(k4.turRozeti).toBe('ROUND 1 · 5/6');
    expect([k4.piyasaSatirlari[0], k4.piyasaSatirlari[3], k4.piyasaSatirlari[2], k4.piyasaSatirlari[4]]).toEqual([
      [h('STRAIGHT ON', 'metin'), h('3', 'metin'), h('30%', 'soluk')], [h('FAILS', 'metin'), h('6', 'metin'), h('60%', 'soluk')],
      [h('REST, GO', 'metin'), h('0', 'metin'), h('0%', 'soluk')], [h('UNDECIDED', 'soluk'), h('2', 'metin'), B],
    ]);
    expect(k4.piyasaRozeti).toBe('13 · 3 COINS');
    expect(k4.piyasaSutunlari).toEqual(['PATH', 'N', 'SHARE']);
    const pb = S.kare4(ara, { ...piyasa, piyasaPayi: { DOGRUDAN: null, GERI_TEST: 1.5, DINLENME: '0.2', BASARISIZ: -0.1 }, piyasaToplam: null }, null, null, null);
    expect(pb.piyasaSatirlari.map(x => x[2])).toEqual([B, B, B, B, B]);
    expect(pb.piyasaRozeti).toBe('—');
    const yok = S.kare4(ara, null, null, 6, ['closed']);
    expect([yok.piyasaRozeti, yok.piyasaSatirlari[0], yok.turRozeti, yok.dipnotlar.length]).toEqual(['—', [h('STRAIGHT ON', 'metin'), B, B], '—', 1]);
    expect(S.kare4(ara, { ...piyasa, DOGRUDAN: '3' }, null, null, null).piyasaSatirlari[0][1]).toEqual(B);
    dilde('tr');
    const tr = S.kare4(ara, piyasa, { turNo: 1, yer: 5 }, 6, null);
    expect(tr.piyasaSatirlari[0][2].metin).toBe('%30');
    expect(tr.dipnotlar).toEqual([TR['sk.train.p15.griSatir']]);
  });
  olcumlu(iosVar, 'iOS')('karne kare 5: sürerken «—» + boş hâl; biten boş; kazanılan tur; bekleme satırı', () => {
    const f = t9();
    const ara = vaka(f.karne, 'ara');
    const k5a = S.kare5(ara);
    expect([k5a.bitti, k5a.uclu.map(x => x.deger), k5a.karne.map(x => x.deger), k5a.bos]).toEqual([false, [B, B, B], [B, B, B, B, B], EN['sk.train.p16.karne.bos']]);
    expect(S.bekleme(true, ara)).toEqual({ metin: EN['sk.train.p16.karakter.bekliyor'], ikinci: 'Counted so far: 4' });
    expect([S.bekleme(false, ara), S.bekleme(true, { ...ara, cumle: [] })]).toEqual([null, null]);
    expect(S.bekleme(true, { ...ara, sayilan: undefined })!.ikinci).toBe('Counted so far: —');
    const k5b = S.kare5(vaka(f.karne, 'bitti'));
    expect([k5b.bitti, k5b.uclu.map(x => x.deger), k5b.karne[0].deger, k5b.karne[3], k5b.bos])
      .toEqual([true, [h('0', 'metin'), h('0', 'metin'), B], B, { etiket: 'ROUND WON', deger: h('NO · not above the lazy pick', 'zarar'), genis: true }, null]);
    const kazan = { ...ara, puanlanan: 6, isabet: 4, kararsiz: 1, kazandi: true, tembel: { yol: 'GERI_TEST', isabet: 3 }, void: { n: 2 } };
    const k5c = S.kare5(kazan);
    expect(k5c.uclu.map(x => x.deger)).toEqual([h('6', 'metin'), h('4', 'kazanc'), h('3', 'vurgu')]);
    expect(k5c.karne.map(x => x.deger)).toEqual([h('4/6', 'metin'), h('RETEST, GO · 3/6', 'soluk'), h('1', 'soluk'), h('YES · beat the lazy pick', 'kazanc'), h('2', 'soluk')]);
    expect(S.kare5({ puanlanan: 'x', kazandi: true } as Record<string, unknown>).bitti).toBe(false);
  });
});

// ── I2 · iOS kaynağı ──────────────────────────────────────────────────────

describe('I2 iOS kaynağı', () => {
  olcumlu(iosVar, 'iOS')('dört yol sırası · gövde {yol} · iOS P16 dosyalarındaki her sk.train.p16.* sözü RN P16 dosyalarında + katalogda', () => {
    const par = git(IOS, 'CryptoHighway/SK/Train/SKP16Parcalari.swift')!;
    expect(par).toContain('static let yollar = ["DOGRUDAN", "GERI_TEST", "DINLENME", "BASARISIZ"]');
    expect([...S.YOLLAR]).toEqual(['DOGRUDAN', 'GERI_TEST', 'DINLENME', 'BASARISIZ']);
    expect(git(IOS, 'CryptoHighway/SK/Train/SKTrainModelleri.swift')!).toContain('case .DOGRUDAN, .GERI_TEST, .DINLENME, .BASARISIZ: return ["yol": .metin(yol.rawValue)]');
    const kaynaklar = ['CryptoHighway/SK/Train/Kalip/SKKalipItki.swift', 'CryptoHighway/SK/Train/SKP16Parcalari.swift', 'CryptoHighway/SK/Train/SKP16Karnesi.swift'].map(y => git(IOS, y)!).join('\n');
    const ios = new Set([...kaynaklar.matchAll(/"(sk\.train\.p16\.[\w.]+)"/g)].map(m => m[1]));
    expect(ios.size).toBeGreaterThan(40);
    const rn = RN_P16.join('\n');
    const dinamik = (k: string) => /^sk\.train\.p16\.(yol|yolKisa)\./.test(k) && rn.includes('sk.train.p16.yol');
    expect([...ios].filter(k => !rn.includes(`'${k}'`) && !dinamik(k))).toEqual([]);
    for (const k of ios) { expect([k, k in EN, k in TR]).toEqual([k, true, true]); }
  });
});

// ── I3 · Server ───────────────────────────────────────────────────────────

const sunucuDersi = () => JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p16.json')!) as { kalip: string; durum: string; sabitler: DersDetay['sabitler'] };
describe('I3 Server', () => {
  olcumlu(serverVar, 'Server')('P16 itki DENETİMLİ (K3: kayıt satırı yayında); sabitler; ITKI_YOLLARI; karar gövdesi = ItkiKarariSemasi', () => {
    const d = sunucuDersi();
    expect([d.kalip, d.durum]).toEqual(['itki', 'denetimli']);
    expect(['SYMS', 'M', 'CALL_S', 'ROUND', 'RANGE_K', 'VOL_K', 'BODY_MIN', 'IV'].every(a => a in d.sabitler)).toBe(true);
    expect([...ITKI_YOLLARI]).toEqual([...S.YOLLAR]);
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')! + (git(SERVER, 'src/features/sk-train/kalip/itki.ts') ?? '');
    expect(sema).toMatch(/ItkiKarariSemasi = z\s*\.object\(\{\s*yol: z\.enum\(ITKI_YOLLARI\)/);
  });
  olcumlu(iosVar, 'iOS')('iOS vitrin + T9 fikstürü (Server Zod\'lu) RN okuyucularından geçer', () => {
    const v = JSON.parse(git(IOS, VITRIN)!);
    for (const s of Object.values(v.seferler) as Array<{ p16Izleme: unknown; turlar: Array<{ gorunurDurum: unknown; sonuc: unknown }>; karne: unknown; araKarne: unknown }>) {
      if (s.p16Izleme !== null) expect(izlemeOku(s.p16Izleme)).not.toBeNull();
      for (const x of s.turlar) { expect(gorunurOku(x.gorunurDurum)).not.toBeNull(); if (x.sonuc) expect(sonucOku(x.sonuc)).not.toBeNull(); }
      if (s.karne) expect(karneOku(s.karne)).not.toBeNull();
      if (s.araKarne) expect(karneOku(s.araKarne)).not.toBeNull();
    }
    expect(onizlemeOku(v.onizleme)).not.toBeNull();
    const f = t9();
    for (const x of f.onizleme) expect(onizlemeOku(x.yanit)).not.toBeNull();
  });
});

// ── I4 · görünüm (iOS vitrin fikstürü) ─────────────────────────────────────

const V = iosVar ? JSON.parse(git(IOS, VITRIN)!) : null;
const dersOf = (dil: 'en' | 'tr' = 'en'): DersDetay => ({ ...V.ders, sonucCumleleri: V.ders.sonucCumleleri ?? {} } as DersDetay & { dil?: string });
const kur = async (hal: string, o: { okumaHatasi?: TrainHatasi | null; kararHatasi?: TrainHatasi | null; ders?: DersDetay } = {}) => {
  const sefer = V.seferler[hal] as Sefer;
  const kararlar: Array<[string, unknown]> = [];
  const bekleyen = sefer.turlar.find(x => x.durum === 'BEKLIYOR') ?? null;
  const baglam: KalipBaglami = {
    ders: o.ders ?? dersOf(), sefer, tur: bekleyen,
    turAc: async () => null,
    kararVer: async (id, k) => { kararlar.push([id, k]); return o.kararHatasi ?? null; },
    okumaHatasi: o.okumaHatasi ?? null, yenidenSor: () => undefined, etkin: true, gorunurDurum: bekleyen?.gorunurDurum ?? null, sunucuAcar: true,
    onizleme: (async () => ({ hata: { tur: 'ulasilamadi' } })) as unknown as KalipBaglami['onizleme'],
  };
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipItki baglam={baglam} />); });
  return { r, kararlar, sefer };
};
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const yazilar = (r: ReactTestRenderer.ReactTestRenderer, id: string): string[] =>
  r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').map(n =>
    n.findAll(x => (x.type as unknown) === 'Text' && typeof x.props.children === 'string').map(x => x.props.children as string).join(' | '));
const yazi = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => {
  const d = r.root.findAll(n => n.props.testID === id && (n.type as unknown) === 'Text')[0];
  return d.props.children as string;
};
const tus = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(x => x.props.testID === id && typeof x.props.onPressIn === 'function')[0];
const basIn = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => { await act(async () => { tus(r, id).props.onPressIn(); await Promise.resolve(); }); };

describe('I4 görünüm', () => {
  beforeEach(() => { dilde('en'); mockGrafik.p = []; jest.useFakeTimers(); });
  afterEach(() => jest.useRealTimers());

  olcumlu(iosVar, 'iOS')('bekleme: sekmeler · üçlü · bu mum (✓ eşikle) · son itkiler · donmuş biten kart · grafik', async () => {
    const { r, sefer } = await kur('bekleme');
    expect(say(r, 'p16-bekleme')).toBe(1);
    expect(say(r, 'p16-cagri-karti')).toBe(0);
    const satir = izlemeOku((sefer as unknown as { p16Izleme: unknown }).p16Izleme)!.find(x => x.sembol === 'BTCUSDT')!;
    expect(yazilar(r, 'p16-uclu')[0]).toContain(S.uclu(satir)[1].deger!);
    const s = S.olcuSatirlari(satir.buMum, 1.5, 1.0, 0.7);
    expect(say(r, 'p16-sart-aralik-tik')).toBe(s.aralikTik ? 1 : 0);
    expect(say(r, 'p16-son-itki')).toBe(Math.min(3, izlemeOku((sefer as unknown as { p16Izleme: unknown }).p16Izleme)!.flatMap(x => x.sonItkiler).length));
    expect(say(r, 'p16-donmus-kart')).toBe(1);
    const g = mockGrafik.p[mockGrafik.p.length - 1] as { sembol: string; hacim: boolean };
    expect([g.sembol, g.hacim]).toEqual(['BTC', true]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('çağrı: başlık ↑ · geri sayım · çubuk · ölçü + UP · dört tuş varsayılansız · gövde {yol} · grafik ▲ + aralık', async () => {
    const { r, kararlar, sefer } = await kur('cagri');
    const x = sefer.turlar.find(t => t.durum === 'BEKLIYOR')!;
    const g = gorunurOku(x.gorunurDurum)!;
    expect(say(r, 'p16-cagri-karti')).toBe(1);
    expect(yazi(r, 'p16-cagri-basligi')).toBe(`IMPULSE ${S.ok(g.yon)} ${g.sym.replace('USDT', '')}`);
    expect(say(r, 'p16-sayac')).toBe(1);
    expect(yazilar(r, 'p16-yon')[0]).toBe(g.yon > 0 ? 'UP' : 'DOWN');
    expect(r.root.findAll(n => n.props.testID === 'p16-yon' && typeof n.type !== 'string')[0].props.rol).toBe(g.yon > 0 ? 'veri' : 'zarar');
    expect(yazi(r, 'p16-kap')).toBe('Closes only · 12 candles or no score');
    expect(yazi(r, 'p16-alt')).toBe(EN['sk.train.p16.secTalimat']);
    for (const y of S.YOLLAR) expect(tus(r, `p16-yol-${y}`).props.disabled).not.toBe(true);
    const gr = mockGrafik.p[mockGrafik.p.length - 1] as { isaretler: Array<{ yukari: boolean }>; cizgiler: Array<{ stil: string }> };
    expect([gr.isaretler.length, gr.isaretler[0].yukari, gr.cizgiler.map(c => c.stil)]).toEqual([1, g.yon > 0, ['kesik', 'kesik']]);
    await basIn(r, 'p16-yol-GERI_TEST');
    expect(kararlar).toEqual([[x.id, { yol: 'GERI_TEST' }]]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('409 WINDOW_CLOSED: o turda tuşların yerine tek satır; 400 ret zarar satırı', async () => {
    const a = await kur('cagri', { kararHatasi: { tur: 'pencereKapali' } });
    // Çağrı kartı + donmuş (biten) kart: iki DOĞRUDAN tuşu; 409 sonrası çağrı kartındaki düşer.
    expect(say(a.r, 'p16-yol-DOGRUDAN')).toBe(2);
    await basIn(a.r, 'p16-yol-DOGRUDAN');
    expect(say(a.r, 'p16-pencere-kapali')).toBe(1);
    expect(say(a.r, 'p16-yol-DOGRUDAN')).toBe(1);
    await act(async () => { a.r.unmount(); });
    const renkOf = async (h: TrainHatasi) => {
      const x = await kur('cagri', { kararHatasi: h });
      await basIn(x.r, 'p16-yol-DOGRUDAN');
      expect(say(x.r, 'p16-hata')).toBe(1);
      const rk = x.r.root.findAll(n => n.props.testID === 'p16-hata' && typeof n.type !== 'string')[0].props.renk as string;
      await act(async () => { x.r.unmount(); });
      return rk;
    };
    // 400 karar reddi zarar rolünde, öteki (tur kapalı) soluk — iki ayrı renk (iOS `h.kararReddi ? .rdlZarar : .rdlSoluk`).
    expect(await renkOf({ tur: 'gecersizKarar' })).not.toBe(await renkOf({ tur: 'turKapali' }));
  });
  olcumlu(iosVar, 'iOS')('seçildi: donmuş kart, tuşlar kapalı, seçilen vurgu; alt «You chose … · waiting for record»; WAITING soluk', async () => {
    const { r } = await kur('secildi');
    expect(say(r, 'p16-cagri-karti')).toBe(0);
    expect(say(r, 'p16-donmus-kart')).toBe(1);
    for (const y of S.YOLLAR) expect(tus(r, `p16-yol-${y}`).props.disabled).toBe(true);
    expect(yazilar(r, 'p16-alt')[0]).toBe('You chose REST, GO · waiting for record');
    expect(say(r, 'p16-rozet-bekliyor')).toBe(1);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('ısınma · ÇEVRİMDIŞI (izleme null) · okuma düştü → ÇEVRİMDIŞI', async () => {
    const a = await kur('isinma');
    expect(say(a.r, 'p16-isinma') + say(a.r, 'p16-bekleme')).toBe(1);
    await act(async () => { a.r.unmount(); });
    const b = await kur('cevrimdisi');
    expect(say(b.r, 'p16-cevrimdisi')).toBe(1);
    await act(async () => { b.r.unmount(); });
    const c = await kur('bekleme', { okumaHatasi: { tur: 'ulasilamadi' } as TrainHatasi });
    expect(say(c.r, 'p16-cevrimdisi')).toBe(1);
    await act(async () => { c.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('TR: başlık, kapanış ve talimat katalogdan', async () => {
    dilde('tr');
    const { r } = await kur('cagri');
    expect(yazi(r, 'p16-alt')).toBe(TR['sk.train.p16.secTalimat']);
    expect(yazi(r, 'p16-kap')).toBe(TR['sk.train.p16.kapanisNotu'].replace('%@', '12'));
    await act(async () => { r.unmount(); });
  });
  const karneKur = async (hal: string, onizleme: unknown) => {
    const sefer = V.seferler[hal] as Sefer;
    const karne = (sefer.karne ?? (sefer as { araKarne?: HamNesne }).araKarne) as HamNesne;
    const istek = jest.fn(async (_id: string, coz: (v: unknown) => unknown) => {
      const v = coz(onizleme);
      return v ? { veri: v } : { hata: { tur: 'ulasilamadi' } };
    });
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P16Karnesi ders={dersOf()} sefer={sefer} karne={karne} onizlemeOku={istek as never} />); });
    await act(async () => { await Promise.resolve(); });
    return { r, istek, sefer };
  };
  olcumlu(iosVar, 'iOS')('karne ara (sefer açık): önizleme bir kez okunur → piyasa + rozet; tur rozeti; kare 5 «—» + bekleme', async () => {
    const { r, istek, sefer } = await karneKur('karne-ara', V.onizleme);
    expect(istek).toHaveBeenCalledTimes(1);
    const toplam = V.onizleme.piyasaToplam;
    expect(yazilar(r, 'p16-karne-piyasa-rozet')[0]).toBe(toplam === null ? '—' : `${toplam} · 3 COINS`);
    const y = sonTurYeri(sefer);
    expect(yazilar(r, 'p16-karne-tur')[0]).toBe(y ? `ROUND ${y.turNo} · ${y.yer}/6` : '—');
    expect(say(r, 'p16-karne-bos')).toBe(1);
    expect(voidSebepleri(sefer)).toEqual([]);
    // En SON tur yeri (iOS `turlar.reversed()…first`), VOID sebepleri yalnız VOID itki turlarından.
    const t0 = sefer.turlar[0];
    const iki = { turlar: [{ ...t0, gorunurDurum: { ...(t0.gorunurDurum as object), turYeri: { turNo: 1, yer: 1 } } }, { ...t0, id: 'x2', durum: 'VOID', sonuc: { ...(t0.sonuc ?? {}), void: 'offline' }, gorunurDurum: { ...(t0.gorunurDurum as object), turYeri: { turNo: 1, yer: 5 } } }] } as unknown as Sefer;
    expect(sonTurYeri(iki)).toEqual({ turNo: 1, yer: 5 });
    expect(voidSebepleri(iki)).toEqual(['offline']);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('karne biten: önizleme okunmaz (CAMPAIGN_CLOSED) → piyasa «—»; kare 5 dolu', async () => {
    const { r, istek } = await karneKur('karne-biten', V.onizleme);
    expect(istek).not.toHaveBeenCalled();
    expect(yazilar(r, 'p16-karne-piyasa-rozet')[0]).toBe('—');
    expect(say(r, 'p16-karne-bos')).toBe(0);
    await act(async () => { r.unmount(); });
    // KARAR 148: itki parasız (ortak gold çipi çizilmez) → gold P16 bölümünde, yalnız sunucu verdiyse.
    const altinli = { ...(V.seferler['karne-biten'] as Sefer), odul: { gold: 25 } } as Sefer;
    let g!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { g = ReactTestRenderer.create(<P16Karnesi ders={dersOf()} sefer={altinli} karne={altinli.karne as HamNesne} />); });
    expect(say(g, 'p16-karne-gold')).toBe(1);
    await act(async () => { g.unmount(); });
    const altinsiz = await karneKur('karne-biten', null);
    expect(say(altinsiz.r, 'p16-karne-gold')).toBe(0);
    await act(async () => { altinsiz.r.unmount(); });
  });
});

// ── I5 · doktrin + kayıt ──────────────────────────────────────────────────

describe('I5 doktrin + kayıt', () => {
  it('P16 dosyalarında istek yolu, apiClient, * 100 / / 100, toUpperCase yok; tek birim çevirisi oranYuzdesi', () => {
    const k = RN_P16.join('\n').replace(/\/\*\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(k).not.toMatch(/\/sk\/train|apiClient|\* ?100\b|\/ ?100\b|toUpperCase/);
  });
  olcumlu(serverVar, 'Server')('karne bölümü bağlı; P16 denetimli → kayıt iskelet, START kapalı (yayında: iki tek satır)', () => {
    expect(KALIP_KARNELERI.P16).not.toBeNull();
    expect(KALIP_KAYDI.itki).toBe(KalipIskeleti);
    expect(oynanirMi('itki')).toBe(false);
    expect(dersOynanirMi({ id: 'P16', kalip: 'itki', sabitler: sunucuDersi().sabitler })).toBe(false);
  });
});
