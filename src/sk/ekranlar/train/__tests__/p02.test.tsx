/**
 * R-9 · P02 yeniden (TRAIN-ESLIK dalga 1; R3 548 görselleri) — iOS `SKP02Parcalari` + `SKKalipSinyal` + `SKKalipKarnesi›SKP02Karnesi`
 * ikizine ve Server'a çivili.
 *   T1 saf katman = iOS probe'u `sk_p02_parcalari_548_probe.swift`nin her vakası, iOS'un KENDİ fikstürü
 *      `sk_p02_parcalari_548_fikstur.json` üzerinde (karneler Server-542 `p02Karnesi` çıktısı): eğri 11 (EN + TR dip etiketi ·
 *      düşüş · gün ayracı · rol · ölçek · ½ END · sayaç · noktalar · uçlar) · sözleşme dışı 2 · mini kart 6 (EN + TR) · gün
 *      doldu 6 · son 5 dizisi 4 · son sinyal 5. P02-SAF, uygulama girdileri, probe gövdesi, karne bölümü, grafik çizgileri ve
 *      bekliyor gövdesi sha ile çivili (iOS değişirse 🔴, yeniden aktar).
 *   T2 Server: P02 yayında (SYM · IV · TOTAL); karnenin alan adları `p02Karnesi`te; `egri` noktası `{islem, bakiyeP1x, zamanMs}`.
 *   T3 görünüm EN + TR: grafik (teklif → kanal tepe/dip veri kesik · açık işlem → ENTRY/TP/SL · sembol taban ad, kimliği sabit) ·
 *      mini sefer kartı (bakiye · değişim rengi · 40 eğri; KARAR 39) · karar kartında son 5 · bekliyor: gün doldu yalnız rozet,
 *      değilse son sinyal satırı · karne bölümü (k4 96 açık + cümle bekliyor · k5 140 · iflas rozeti) · eğri katmanları.
 *   T4 doktrin: P02 parçalarında istek yolu, `* 100` / `/ 100`, literal renk, `toUpperCase` yok.
 *   T5 kayıt: `KALIP_KARNELERI.P02` bağlı (eksiltme yok: KalipSinyal'in şeridi, karar kartı ve kaçırma defteri yerinde).
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
jest.mock('@react-navigation/native', () => ({ useIsFocused: () => true }));
const mockGrafik: { p: Array<Record<string, unknown>> } = { p: [] };
jest.mock('../grafik/TrainGrafigi', () => ({
  TrainGrafigi: (p: Record<string, unknown>) => { mockGrafik.p.push(p); return null; },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { apiClient } from '../../../../services/apiClient';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../kalip/SinyalParcalar';
import { KalipSinyal, grafikSembolu, islemCizgileri, kanalCizgileri } from '../kalip/KalipSinyal';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import type { KalipBaglami } from '../kalip/kayit';
import type { AcikSinyal, HamNesne, Sefer, Tur } from '../tipler';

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
const api = apiClient as unknown as Record<'get' | 'post', jest.Mock>;

type Fikstur = {
  karneler: Record<string, HamNesne>;
  egri: Array<{ ad: string; karne: string; toplam: number | null; en: string | null; tr: string | null; dusus: number[] | null; gun: number[]; rol: string; alt: number; ust: number; esik: number | null; sayac: string; uzunluk: number }>;
  egriYok: Array<{ ad: string; karne: string | null }>;
  mini: Array<{ ad: string; karne: string | null; bas: number; bak: number; en: Array<string | null>; tr: Array<string | null> }>;
  gun: Array<{ ad: string; karne: string | null; beklenen: string | null }>;
  dizi: Array<{ ad: string; kapanan: number[][]; beklenen: boolean[] }>;
  sonSinyal: Array<{ ad: string; turlar: Array<[number, string]>; beklenen: string | null }>;
};
const fikstur = (): Fikstur => JSON.parse(git(IOS, 'tools/numbers/sk_p02_parcalari_548_fikstur.json')!);

// ── T1 · iOS probe ────────────────────────────────────────────────────────

describe('T1 saf katman = iOS sk_p02_parcalari_548_probe (iOS fikstürü)', () => {
  olcumlu(iosVar, 'iOS')(`T1a aktarılan bloklar ref'tekiler (iOS ${IOS.ref}; değişirse yeniden aktar)`, () => {
    const PAR = git(IOS, 'CryptoHighway/SK/Train/SKP02Parcalari.swift')!;
    const PR = git(IOS, 'tools/numbers/sk_p02_parcalari_548_probe.swift')!;
    const KK = git(IOS, 'CryptoHighway/SK/Train/SKKalipKarnesi.swift')!;
    const KS = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipSinyal.swift')!;
    expect(sha12(/\/\/ P02-SAF:BAS\n([\s\S]*?)\/\/ P02-SAF:SON/.exec(PAR)![1])).toBe('f09900d0467c');
    expect(sha12(PAR.slice(PAR.indexOf('// MARK: - Uygulama girdileri'), PAR.indexOf('// MARK: - Bakiye eğrisi')))).toBe('29f7b7271b58');
    expect(sha12(PR.slice(PR.indexOf('for v in f.egri {'), PR.lastIndexOf('if hata > 0')))).toBe('dc73ac654b6e');
    expect(sha12(KK.slice(KK.indexOf('private struct SKP02Karnesi'), KK.indexOf('// MARK: - P03')))).toBe('e13e8dc47973');
    expect(sha12(KS.slice(KS.indexOf('private var kanalCizgileri'), KS.indexOf('/// Kaçırma defteri')))).toBe('1ed8e1fd845f');
    expect(sha12(KS.slice(KS.indexOf('private func bekliyorGovdesi'), KS.indexOf('private var bekliyorSatiri')))).toBe('3f7ae8d02721');
  });
  olcumlu(iosVar, 'iOS')('eğri: 11 vaka EN + TR (dip etiketi · düşüş · gün · rol · ölçek · ½ END · sayaç · uzunluk · noktalar · uçlar) + sözleşme dışı', () => {
    const f = fikstur();
    expect(f.egri.length).toBe(11);
    for (const v of f.egri) {
      const k = f.karneler[v.karne];
      for (const [dil, beklenen] of [['en', v.en], ['tr', v.tr]] as const) {
        dilde(dil);
        const e = S.egri(k, v.toplam)!;
        expect([v.ad, dil, e !== null]).toEqual([v.ad, dil, true]);
        expect([v.ad, dil, e.dipEtiketi]).toEqual([v.ad, dil, beklenen]);
        expect([v.ad, e.dusus && [e.dusus.tepeIslem, e.dusus.dipIslem, e.dusus.tepeP1x, e.dusus.dipP1x]]).toEqual([v.ad, v.dusus]);
        expect([v.ad, e.gunAyraclari, e.rol, e.alt, e.ust, e.esikP1x, e.sayac, e.uzunluk]).toEqual([v.ad, v.gun, v.rol, v.alt, v.ust, v.esik, v.sayac, v.uzunluk]);
        const ham = k.egri as Array<{ islem: number; bakiyeP1x: number }>;
        expect([v.ad, e.noktalar.map(n => [n.islem, n.bakiyeP1x])]).toEqual([v.ad, ham.map(n => [n.islem, n.bakiyeP1x])]);
        expect([S.egriX(e, 0), Math.abs(S.egriX(e, e.uzunluk) - 1) < 1e-12]).toEqual([0, true]);
        if (e.dusus && e.dusus.dipP1x === e.alt) expect(Math.abs(S.egriY(e, e.dusus.dipP1x) - 1) < 1e-12).toBe(true);
      }
    }
    dilde('en');
    expect(f.egriYok.length).toBe(2);
    for (const v of f.egriYok) expect([v.ad, S.egri(v.karne ? f.karneler[v.karne] : {}, 30)]).toEqual([v.ad, null]);
  });
  olcumlu(iosVar, 'iOS')('mini kart 6 EN + TR · gün doldu 6 · son 5 dizisi 4 · son sinyal 5', () => {
    const f = fikstur();
    for (const v of f.mini) {
      const k = v.karne ? f.karneler[v.karne] : null;
      for (const [dil, b] of [['en', v.en], ['tr', v.tr]] as const) {
        dilde(dil);
        const m = S.miniKart(k, v.bas, v.bak);
        expect([v.ad, dil, m.bakiye, m.degisim]).toEqual([v.ad, dil, b[0], b[1]]);
        expect([v.ad, m.degisim === '—', m.degisimDegeri === null]).toEqual([v.ad, m.degisim === '—', m.degisim === '—']);
      }
    }
    for (const v of f.gun) {
      for (const dil of ['en', 'tr'] as const) {
        dilde(dil);
        expect([v.ad, dil, S.gunDoldu(v.karne ? f.karneler[v.karne] : null)]).toEqual([v.ad, dil, v.beklenen]);
      }
    }
    dilde('en');
    for (const v of f.dizi) {
      const s = S.sonucDizisi(v.kapanan.map(([sira, netP1x]) => ({ sira, netP1x })));
      expect([v.ad, s, S.diziYokMetni(s), s.length <= S.DIZI_UZUNLUGU]).toEqual([v.ad, v.beklenen, v.beklenen.length === 0 ? '—' : null, true]);
    }
    for (const v of f.sonSinyal) {
      const turlar = v.turlar.flatMap(([sira, durum]) => (typeof sira === 'number' && typeof durum === 'string' ? [{ sira, durum }] : []));
      expect([v.ad, S.sonSinyal(turlar)]).toEqual([v.ad, v.beklenen]);
    }
    expect(S.DIZI_UZUNLUGU).toBe(5);
  });
});

// ── T2 · Server ───────────────────────────────────────────────────────────

describe('T2 Server', () => {
  olcumlu(serverVar, 'Server')('P02 yayında (SYM · IV · TOTAL); karnenin alan adları Server p02Karnesi\'nde', () => {
    const d = JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p02.json')!) as { kalip: string; durum: string; sabitler: Record<string, { deger: unknown }> };
    expect([d.kalip, d.durum, d.sabitler.SYM.deger, d.sabitler.IV.deger, S.toplam(d.sabitler)]).toEqual(['sinyal-seferi', 'yayinda', 'BTCUSDT', '15m', 30]);
    const k = git(SERVER, 'src/features/sk-train/kalip/sinyal-seferi.ts')!;
    for (const a of ['degisimYuzde', 'tepeIslem', 'dususIslem', 'dususTepeP1x', 'dususDipP1x', 'enDerinDususYuzde', 'geriCikisYuzde', 'iflasEsigiP1x', 'girilen', 'sinir']) {
      expect([a, k.includes(a)]).toEqual([a, true]);
    }
    expect(k).toMatch(/egri: \[\{ islem: 0, bakiyeP1x: start, zamanMs: null \}/);
  });
});

// ── T3 · görünüm ──────────────────────────────────────────────────────────

const tur = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'sinyal-seferi', durum: 'ACIK', sembol: 'BTCUSDT', aralik: '15m', acilisMumMs: null,
  kapanisMumMs: null, karar: { yon: 'LONG' }, sonuc: null, netP1x: null, ucretP1x: 12, oyuncuKarari: true, kararAni: null,
  kapatan: null, sinyalId: null, olusturuldu: '2026-10-27T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null,
  ...o,
});
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P02', durum: 'ACIK', baslangicP1x: 1_000_000, bakiyeP1x: 1_000_000, hedefTur: 30, bitenTur: 0,
  acildi: '2026-10-27T10:00:00.000Z', bitti: null, turlar: [], karne: null, siradakiTur: null, ...o,
});
const onizleme = (riskYuzde: number) => ({
  riskYuzde, riskP1x: riskYuzde * 100, sl: 100, tp: 110, adet: 0.01, stopNetP1x: -riskYuzde * 100, hedefNetP1x: 200, stopUcretP1x: 5, kaldiracKati: 1.2,
});
const sinyal = (o: Partial<AcikSinyal> = {}): AcikSinyal => ({
  tur: tur({ id: 'g', durum: 'BEKLIYOR' }),
  sinyal: { id: 'g1', dersId: 'P02', sembol: 'BTCUSDT', aralik: '15m', mumMs: 0, yon: 'LONG', pencereBitis: 'x', kural: { n: 20, kanalTepe: 96_500.5, kanalDip: 95_100 }, olusturuldu: 'x' },
  kisiselBitis: 'x', kalanMs: 120_000, kesme: 'close', bakiyeP1x: 0, canli: { fiyat: 100, zaman: 'x' },
  onizleme: [onizleme(1), onizleme(2)], risk: { min: 0.5, max: 3, adim: 0.5, cipler: [1, 2], son: 2 },
  kesmeSecenekleri: [], olcum: { n: 2, gereken: 5 }, kisiselSure: null, ...o,
});
const DERS = { id: 'P02', kalip: 'sinyal-seferi', sabitler: { SYM: { deger: 'BTCUSDT' }, IV: { deger: '15m' }, TOTAL: { deger: 30 } }, sonucCumleleri: {} };
const kur = async (sefer: Sefer, sinyaller: AcikSinyal[]) => {
  api.get.mockImplementation(async (yol: string) => (yol === '/sk/train/sinyaller' ? { data: sinyaller } : { error: { status: 500 } }));
  const baglam = { ders: DERS, sefer, tur: null, turAc: async () => null, kararVer: async () => null, okumaHatasi: null, yenidenSor: () => {}, etkin: true, gorunurDurum: null, sunucuAcar: true, onizleme: async () => ({ hata: { tur: 'bulunamadi' } }) } as unknown as KalipBaglami;
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipSinyal baglam={baglam} />); });
  for (let i = 0; i < 6; i++) await act(async () => { await Promise.resolve(); });
  return r;
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const rozet = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => r.root.findAllByProps({ testID: id }).find(n => typeof n.props.metin === 'string')!.props.metin;
const sonGrafik = () => mockGrafik.p.at(-1) as { sembol: string; aralik: string; cizgiler: Array<{ id: string; fiyat: number; stil: string }> };
const renk = (r: string) => r;

describe('T3 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers(); dilde('en'); mockGrafik.p = []; api.get.mockReset(); });
  afterEach(() => jest.useRealTimers());

  it('grafik çizgileri saf: kanal yalnız sunucunun sayısıyla · işlem ENTRY/TP/SL · sembol taban ad', () => {
    expect(kanalCizgileri(sinyal(), renk).map(c => [c.id, c.fiyat, c.stil, c.renk])).toEqual([['train.p02.kanalTepe', 96_500.5, 'kesik', 'veri'], ['train.p02.kanalDip', 95_100, 'kesik', 'veri']]);
    expect(kanalCizgileri(sinyal({ sinyal: { ...sinyal().sinyal, kural: { n: 20 } } }), renk)).toEqual([]);
    expect(kanalCizgileri(null, renk)).toEqual([]);
    const g = { yon: 'LONG', pencereBitisMs: null, giris: { fiyat: 95_000, sl: 94_500, tp: 96_000, adet: 0.01, atr: 300, riskYuzde: 2, riskP1x: 2000, girisMs: 1, bitisMs: 2 }, canli: null };
    expect(islemCizgileri(tur({ gorunurDurum: g as unknown as HamNesne }), renk).map(c => [c.id, c.fiyat, c.stil, c.renk])).toEqual([
      ['train.entry', 95_000, 'duz', 'veri'], ['train.tp', 96_000, 'kesik', 'amber'], ['train.sl', 94_500, 'noktali', 'zarar'],
    ]);
    expect([islemCizgileri(tur(), renk), islemCizgileri(null, renk)]).toEqual([[], []]);
    expect([grafikSembolu(sinyal(), null, DERS.sabitler), grafikSembolu(null, tur({ sembol: 'ETHUSDT' }), DERS.sabitler), grafikSembolu(null, null, DERS.sabitler), grafikSembolu(null, null, {})]).toEqual(['BTC', 'ETH', 'BTC', null]);
  });
  olcumlu(iosVar, 'iOS')('teklif varken: grafik kanal çizgileri · mini kart (bakiye + değişim + 40 eğri) · karar kartında son 5 (✓ ✕)', async () => {
    const k = fikstur().karneler['acik-3'];
    const turlar = [tur({ id: 'a', sira: 1, durum: 'KAPANDI', netP1x: 500 }), tur({ id: 'b', sira: 2, durum: 'KAPANDI', netP1x: -200 }), tur({ id: 'c', sira: 3, durum: 'KAPANDI', netP1x: 0 })];
    const r = await kur(seferOf({ araKarne: k as never, bakiyeP1x: k.bakiyeP1x as number, turlar }), [sinyal()]);
    const g = sonGrafik();
    expect([g.sembol, g.aralik, g.cizgiler.map(c => c.id)]).toEqual(['BTC', '15m', ['train.p02.kanalTepe', 'train.p02.kanalDip']]);
    expect([say(r, 'p02-mini'), say(r, 'p02-egri-mini'), say(r, 'p02-sonuclar')]).toEqual([1, 1, 1]);
    expect([say(r, 'p02-sonuc-kazanc'), say(r, 'p02-sonuc-kayip')]).toEqual([1, 2]);
    const m = S.miniKart(k, 1_000_000, k.bakiyeP1x as number);
    expect([metin(r).includes(m.bakiye!), metin(r).includes(m.degisim)]).toEqual([true, true]);
    // Eksiltme yok: şerit, karar kartı, giriş tuşu yerinde.
    expect([say(r, 'train-p02-serit'), say(r, 'train-p02-karar'), r.root.findAllByProps({ testID: 'train-p02-giris' }).length > 0]).toEqual([1, 1, true]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('bekliyor: gün doldu → yalnız «Day done · 5/5» · değilse bekliyor + son sinyal (hata zarar) · KARAR 39 başlangıç 0 → bakiye yok', async () => {
    const gun = fikstur().karneler['acik-5-gun'];
    const r = await kur(seferOf({ araKarne: gun as never }), []);
    expect([say(r, 'p02-gun-tamam'), say(r, 'p02-son-sinyal'), rozet(r, 'p02-gun-tamam')]).toEqual([1, 0, 'Day done · 5/5']);
    await act(async () => { r.unmount(); });
    const r2 = await kur(seferOf({ baslangicP1x: 0, bakiyeP1x: 0, turlar: [tur({ id: 'k', sira: 4, durum: 'KACIRILDI_HATA' })] }), []);
    expect([say(r2, 'p02-gun-tamam'), say(r2, 'p02-son-sinyal'), metin(r2).includes('Last signal: MISSED · ONLINE'), say(r2, 'p02-mini-bakiye')]).toEqual([0, 1, true, 0]);
    await act(async () => { r2.unmount(); });
    dilde('tr');
    const r3 = await kur(seferOf({ araKarne: gun as never }), []);
    expect(rozet(r3, 'p02-gun-tamam')).toBe('Gün tamam · 5/5');
    await act(async () => { r3.unmount(); });
    dilde('en');
  });
  olcumlu(iosVar, 'iOS')('karne bölümü: açık k4 96 + cümle bekliyor · biten k5 140 · iflas «Campaign over» · eğri katmanları (START · ½ END · düşüş · dip «+n% ↑» · sayaç)', async () => {
    const f = fikstur();
    const Bolum = KALIP_KARNELERI.P02!;
    const ciz = async (k: HamNesne) => {
      let r!: ReactTestRenderer.ReactTestRenderer;
      await act(async () => { r = ReactTestRenderer.create(<Bolum ders={DERS as never} sefer={seferOf()} karne={k} />); });
      // Ölçü: SVG genişliği düzende gelir.
      const kap = r.root.findAll(n => typeof n.props.onLayout === 'function' && /^p02-egri/.test(n.props.testID ?? ''))[0];
      if (kap) await act(async () => { kap.props.onLayout({ nativeEvent: { layout: { width: 320, height: 140 } } }); });
      return r;
    };
    const ac = await ciz(f.karneler['acik-3']);
    expect([say(ac, 'p02-egri-k4'), say(ac, 'p02-egri-k5'), metin(ac).includes('The sentence comes when your campaign ends')]).toEqual([1, 0, true]);
    await act(async () => { ac.unmount(); });
    const ifl = await ciz(f.karneler['iflas-7']);
    const e = S.egri(f.karneler['iflas-7'], 30)!;
    expect([say(ifl, 'p02-egri-k5'), say(ifl, 'p02-karne-iflas'), say(ifl, 'p02-egri-esik'), say(ifl, 'p02-egri-dip'), say(ifl, 'p02-egri-dusus')]).toEqual([1, 1, 1, 1, 1]);
    const yazilar = metin(ifl);
    for (const s of ['START', '½ END', e.dipEtiketi!, e.sayac]) expect([s, yazilar.includes(s)]).toEqual([s, true]);
    expect(rozet(ifl, 'p02-karne-iflas')).toBe('Campaign over');
    expect(say(ifl, 'p02-egri-gun')).toBe(e.gunAyraclari.length);
    await act(async () => { ifl.unmount(); });
    dilde('tr');
    const tr = await ciz(f.karneler['iflas-7']);
    expect(['BAŞ', '½ SON', S.egri(f.karneler['iflas-7'], 30)!.dipEtiketi!].map(s => metin(tr).includes(s))).toEqual([true, true, true]);
    expect(rozet(tr, 'p02-karne-iflas')).toBe('Sefer bitti');
    await act(async () => { tr.unmount(); });
    dilde('en');
  });
});

// ── T4 · doktrin ──────────────────────────────────────────────────────────

describe('T4 doktrin', () => {
  it('P02 parçalarında istek yolu, yüzde çarpanı, literal renk, toUpperCase yok', () => {
    const src = fs.readFileSync(path.join(D, 'kalip/SinyalParcalar.tsx'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    expect(/\/sk\/train|apiClient|\* ?100\b|\/ ?100\b|toUpperCase|#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(src)).toBe(false);
  });
});

// ── T5 · kayıt ────────────────────────────────────────────────────────────

describe('T5 kayıt', () => {
  it('KALIP_KARNELERI.P02 bağlı', () => {
    expect(KALIP_KARNELERI.P02).not.toBeNull();
  });
});

// ── T6 · sınır vakaları (iOS `SKP02Parcalari` guard'larının aynısı; mutasyon S2 · S5 · S10 · S11 · S12 · S21) ──

describe('T6 sınır vakaları', () => {
  const nk = (islem: number, bakiyeP1x: number, zamanMs: number | null = null) => ({ islem, bakiyeP1x, zamanMs });
  const karne = (egri: unknown[], ek: Record<string, unknown> = {}) => ({ egri, ...ek });
  const DUSUS = { enDerinDususYuzde: 3, dususTepeP1x: 1_020_000, dususDipP1x: 990_000, geriCikisYuzde: 3 };
  const UC = [nk(0, 1_000_000), nk(1, 1_020_000), nk(2, 990_000)];

  it('islem sırası 0…n değilse eğri yok (iOS allSatisfy offset == islem)', () => {
    expect(S.egri(karne([nk(0, 1_000_000), nk(2, 1_010_000)]), null)).toBeNull();
    expect(S.egri(karne([nk(1, 1_000_000), nk(0, 1_010_000)]), null)).toBeNull();
    expect(S.egri(karne([nk(0, 1_000_000), nk(1, 1_010_000)]), null)).not.toBeNull();
  });

  it('düşüş yalnız 0 ≤ tepe ≤ dip ≤ n iken', () => {
    expect(S.egri(karne(UC, { ...DUSUS, tepeIslem: 1, dususIslem: 2 }), null)!.dusus).not.toBeNull();
    expect(S.egri(karne(UC, { ...DUSUS, tepeIslem: 2, dususIslem: 1 }), null)!.dusus).toBeNull();
    expect(S.egri(karne(UC, { ...DUSUS, tepeIslem: 1, dususIslem: 3 }), null)!.dusus).toBeNull();
    expect(S.egri(karne(UC, { ...DUSUS, tepeIslem: -1, dususIslem: 2 }), null)!.dusus).toBeNull();
  });

  it('düz ölçek (alt = üst) bir birim aşağı kaçar', () => {
    const e = S.egri(karne([nk(0, 0), nk(1, 0)]), null)!;
    expect([e.alt, e.ust]).toEqual([-1, 0]);
  });

  it('gün ayracı başlangıç noktasından kurulmaz (iOS 2..<n)', () => {
    const G = 86_400_000;
    expect(S.gunAyraclari([nk(0, 1, 10 * G), nk(1, 1, 11 * G + 1000), nk(2, 1, 11 * G + 2000)])).toEqual([]);
    expect(S.gunAyraclari([nk(0, 1), nk(1, 1, 10 * G), nk(2, 1, 11 * G)])).toEqual([1]);
  });

  it('gün UTC günüdür, yerel gün değil', () => {
    const G = 86_400_000;
    const g0 = 20_000 * G;
    // Aynı UTC gününde yerel günü değişen bir saat çifti (TZ UTC ise yok → yalnız UTC sınırı sınanır).
    const h = Array.from({ length: 23 }, (_, i) => i).find(i => new Date(g0 + i * 3_600_000).getDate() !== new Date(g0 + (i + 1) * 3_600_000).getDate());
    if (h !== undefined) expect(S.gunAyraclari([nk(0, 1), nk(1, 1, g0 + h * 3_600_000), nk(2, 1, g0 + (h + 1) * 3_600_000)])).toEqual([]);
    expect(S.gunAyraclari([nk(0, 1), nk(1, 1, g0 - 1), nk(2, 1, g0)])).toEqual([1]);
  });

  it('kapananlar yalnız KAPANDI turlar (açık turun ara neti sayılmaz)', () => {
    const t = (sira: number, durum: string, netP1x: number | null) => ({ kalip: 'sinyal-seferi', durum, netP1x, sira }) as never;
    expect(S.kapananlar([t(1, 'KAPANDI', 5), t(2, 'ACIK', 7), t(3, 'KAPANDI', -2)])).toEqual([{ sira: 1, netP1x: 5 }, { sira: 3, netP1x: -2 }]);
  });
});
