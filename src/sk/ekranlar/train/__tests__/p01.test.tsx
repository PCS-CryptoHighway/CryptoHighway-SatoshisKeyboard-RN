/**
 * R-1 · P01 `tp-sl-tur/P01` (TRAIN-ESLIK dalga 1) — iOS 21609578 ikizine ve Server'a çivili.
 *   P1 saf sunum = iOS `sk_p01_sunum_547_guard.py`nin kendi GIRDI → BEKLENEN tablosu (iOS'tan `git show`, `python3 -I`)
 *   P2 kip yalnız sabitlerden: iOS sırası + P12 yasak adları iOS kaynağından; Server'ın dört tp-sl-tur dersi kendi kipini
 *      seçer, yalnız P01 oynanır; ızgara P01 sabitlerinden
 *   P3 Server P01 vektörü: bilet SL:TP payı = b : a, TP çıkışı işareti 1, SL çıkışı 0; seferin kapanışları izi doldurur
 *   P4 önizleme döngüsü: yalnız `etkin` + tur yok; 5 sn; 429 5 sn; öteki hata ≥ 5 sn geri çekilme; kalıcı durur; seçim sorguya
 *   P5 görünüm: Server biçimli önizleme üretilmiş okuyucudan geçer, çizgi + plan + bilet + tuş; açık tur satırları; EN + TR
 *   P6 doktrin: kip dosyalarında ders adı yok, `/onizleme` ve `/sk/train` yok, para hesabı yok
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
const mockGrafik: { cizgiler: unknown[] } = { cizgiler: [] };
jest.mock('../grafik/TrainGrafigi', () => ({
  TrainGrafigi: (p: { cizgiler: unknown[] }) => { mockGrafik.cizgiler = p.cizgiler; return null; },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../kalip/tpSlTur/P01Parcalar';
import { kipSec, P12_YASAK_ADLAR, RN_OYNANAN_KIPLER, tpSlOynanirMi } from '../kalip/tpSlTur/kip';
import { KalipP01, p01Beklemesi, p01Cizgileri } from '../kalip/tpSlTur/P01';
import { onizlemeEtiketle } from '../tipler/tp-sl-tur';
import { onizlemeRitmi, type Sonuc, type TrainHatasi } from '../servis';
import { KALIP_KAYDI, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi } from '../bicim';
import { AcikTurSatirlari, GERI_SAYIM_ESIGI_SN, geriSayimRolu, longMu } from '../kalip/tpSlTur/ortak';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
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

/** iOS nöbetinin Python sözlükleri (`GIRDI` · `BEKLENEN`) → JSON (yalnız veri bloğu `python3 -I` ile koşulur). */
const iosTablosu = (): { GIRDI: Record<string, unknown[]>; BEKLENEN: Record<string, unknown[]> } => {
  const src = git(IOS, 'tools/numbers/sk_p01_sunum_547_guard.py')!;
  const bas = src.indexOf('GIRDI = {');
  const son = src.indexOf('\ndef ', bas);
  const blok = src.slice(bas, son);
  const r = spawnSync('python3', ['-I', '-c', `import json\n${blok}\nprint(json.dumps({"GIRDI": GIRDI, "BEKLENEN": BEKLENEN}))`], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};
const yuvarla = (x: number | null) => (x === null ? null : Math.round(x * 10_000) / 10_000);

describe('P1 saf sunum = iOS 547 GIRDI → BEKLENEN', () => {
  olcumlu(iosVar, 'iOS')(`turIzi · izGorunumu · sabitler · bilet · tus · gecen (iOS ${IOS.ref})`, () => {
    const { GIRDI: G, BEKLENEN: B } = iosTablosu();
    let n = 0;
    (G.turIzi as [number, number[], boolean][]).forEach((g, i) => { n++; expect([i, S.turIzi(...g)]).toEqual([i, B.turIzi[i]]); });
    (G.izGorunumu as S.Iz[]).forEach((g, i) => {
      n++;
      const v = S.izGorunumu(g);
      expect([g, [v.dolgu, v.dolguOpakligi, v.cerceve]]).toEqual([g, B.izGorunumu[i]]);
    });
    expect([S.ACIK_DOLGU, S.NABIZ_EN_AZ]).toEqual(B.sabit);
    (G.bilet as [number | null, number | null, number | null, number | null][]).forEach((g, i) => {
      n++;
      const b = S.bilet(...g);
      expect([i, b === null ? null : [yuvarla(b.slPayi), yuvarla(b.giris), yuvarla(b.fiyat)]]).toEqual([i, B.bilet[i]]);
    });
    (G.tus as Array<{ acik: boolean; biten: number; hedef: number | null; tur: boolean; girisMs: number | null; oniz: S.OnizlemeHali }>).forEach((g, i) => {
      n++;
      const t0 = S.tus({ seferAcik: g.acik, bitenTur: g.biten, hedefTur: g.hedef, acikTur: g.tur, girisMs: g.girisMs, onizleme: g.oniz });
      const dizi = t0.tur === 'acik' ? [t0.tur, t0.sira, t0.girisMs] : t0.tur === 'baslat' || t0.tur === 'kapali' ? [t0.tur, t0.sira] : [t0.tur];
      expect([i, [...dizi, S.basilirMi(t0)]]).toEqual([i, B.tus[i]]);
    });
    (G.gecen as [number, number][]).forEach((g, i) => { n++; expect([i, S.gecenSaniye(...g)]).toEqual([i, B.gecen[i]]); });
    expect(n).toBe(34);
  });
  olcumlu(iosVar, 'iOS')('nabız periyodu ve önizleme aralığı iOS kaynağının sayısı', () => {
    const rozet = git(IOS, 'CryptoHighway/SK/Bilesen/SKCanliRozeti.swift')!;
    expect(rozet).toMatch(new RegExp(`static let trainNabizPeriyodu[^=]*= ${String(S.NABIZ_PERIYODU_SN).replace('.', '\\.')}\\b`));
    const tpsl = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipTpSlTur.swift')!;
    expect(tpsl).toMatch(new RegExp(`static let onizlemeAraligi: TimeInterval = ${S.ONIZLEME_ARALIGI_SN}\\b`));
  });
});

const dersSabitleri = (id: string): Record<string, { deger: unknown; kaynakIzi: string }> =>
  (JSON.parse(git(SERVER, `src/content/sk/train/dersler/${id.toLowerCase()}.json`)!) as { sabitler: Record<string, { deger: unknown; kaynakIzi: string }> }).sabitler;

describe('P2 kip yalnız sabitlerden', () => {
  olcumlu(iosVar, 'iOS')('sıra ve P12 yasak adları iOS kaynağıyla aynı', () => {
    const tpsl = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipTpSlTur.swift')!;
    const govde = tpsl.slice(tpsl.indexOf('private var kip: Kip?'), tpsl.indexOf('private var grafikAraligi'));
    const sira = ['"TP_SL_MIN"', '"STOP_MIN"', 'p12Kipi(s)', '"FLAG_MS"'].map(x => govde.indexOf(x));
    expect(sira.every(x => x >= 0)).toBe(true);
    expect([...sira].sort((a, b) => a - b)).toEqual(sira);
    const yasak = /static let p12YasakAdlar = \[([^\]]*)\]/.exec(tpsl)![1];
    expect([...yasak.matchAll(/"([A-Z_]+)"/g)].map(m => m[1])).toEqual([...P12_YASAK_ADLAR]);
  });
  olcumlu(serverVar, 'Server')("Server'ın dört tp-sl-tur dersi kendi kipini seçer; yalnız P01 oynanır", () => {
    expect(['P01', 'P05', 'P11', 'P12'].map(id => kipSec(dersSabitleri(id))?.tur)).toEqual(['p01', 'p05', 'p11', 'p12']);
    expect(['P01', 'P05', 'P11', 'P12'].map(id => tpSlOynanirMi(dersSabitleri(id)))).toEqual([true, true, false, false]);
    expect([...RN_OYNANAN_KIPLER]).toEqual(['p01', 'p05']);
    const k = kipSec(dersSabitleri('P01'));
    expect(k?.tur === 'p01' && k.izgara).toEqual({ degerler: [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3], varsayilan: 2, adim: 0.25 });
  });
  it('sabit yoksa ya da bozuksa kip yok (dürüst satır)', () => {
    expect(kipSec({})).toBeNull();
    expect(kipSec({ TP_SL_MIN: { deger: 1 }, TP_SL_MAX: { deger: 0.5 }, TP_SL_ADIM: { deger: 0.25 } })).toBeNull();
    expect(kipSec({ SL_ATR: { deger: 1 }, TP_KAT: { deger: 2 }, ELLE_KAPANIS: { deger: 1 }, FLAG_MS: { deger: 1 } })?.tur).toBe('p05');
  });
});

type Vaka = { ad: string; a: number; b: number; giris: { fiyat: number }; beklenen: { plan: { tp: number; sl: number; entry: number }; basaBas: { d: number; p: number; x: number }; cikis: { neden: string; fiyat: number } | null; kapanis: { net: number } | null } };
const vektor = (): { vakalar: Vaka[]; sefer: { turVakalari: Vaka[] } } => JSON.parse(git(SERVER, 'tests/sk/train/vektorler/p01.json')!);

describe('P3 Server P01 vektörü', () => {
  olcumlu(serverVar, 'Server')('bilet: SL payı = b ÷ (a + b); TP çıkışı işareti 1, SL çıkışı 0', () => {
    const v = vektor();
    expect(v.vakalar.length).toBe(10);
    for (const c of v.vakalar) {
      const p = c.beklenen.plan;
      const b = S.bilet(p.entry, p.tp, p.sl, c.beklenen.cikis?.fiyat ?? null)!;
      expect([c.ad, Math.round(b.slPayi * 1e9) / 1e9]).toEqual([c.ad, Math.round((c.b / (c.a + c.b)) * 1e9) / 1e9]);
      if (c.beklenen.cikis?.neden === 'TP') expect([c.ad, b.fiyat]).toEqual([c.ad, 1]);
      if (c.beklenen.cikis?.neden === 'SL') expect([c.ad, b.fiyat]).toEqual([c.ad, 0]);
    }
  });
  olcumlu(serverVar, 'Server')("seferin 10 kapanışı izi doldurur (pilot: net > 0 kazanç, ≤ 0 kayıp)", () => {
    const netler = vektor().sefer.turVakalari.map(c => c.beklenen.kapanis!.net);
    const iz = S.turIzi(10, netler, false);
    expect(iz).toHaveLength(10);
    expect(iz.filter(x => x === 'kazanc').length).toBe(netler.filter(x => x > 0).length);
    expect(iz.filter(x => x === 'kayip').length).toBe(netler.filter(x => x <= 0).length);
  });
});

// ── Server biçimli önizleme: sayılar Server vektörünün ilk vakasından (Eylül 2026 BTC), şekil üretilmiş okuyucudan ──
const vaka0 = (): Vaka => vektor().vakalar[0];
const onizlemeOf = (c: Vaka, katlar: number[] = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3]) => ({
  ders: 'P01', sembol: 'BTCUSDT', tpAtr: c.a, slAtr: c.b, kaydirici: { min: 0.5, max: 3, adim: 0.25, varsayilan: 1 },
  canli: { fiyat: c.beklenen.plan.entry, zaman: '2026-09-29T10:00:00.000Z' },
  atr: { deger: (c.beklenen.plan as unknown as { atr: number }).atr, aralik: '15m', mumSayisi: 500, sonMumMs: 1790644500000 },
  plan: {
    giris: c.beklenen.plan.entry, tp: c.beklenen.plan.tp, sl: c.beklenen.plan.sl, adet: 0.27, hedefNetP1x: 766, stopNetP1x: -10000, rrBrut: 1, rrNet: 0.0766,
    ucretTpP1x: 4623, ucretSlP1x: 4612, basaBas: c.beklenen.basaBas,
  },
  secenekler: {
    tp: katlar.map(k => ({ kat: k, fiyat: c.beklenen.plan.entry + k * (c.beklenen.plan.tp - c.beklenen.plan.entry) })),
    sl: katlar.map(k => ({ kat: k, fiyat: c.beklenen.plan.entry - k * (c.beklenen.plan.entry - c.beklenen.plan.sl) })),
  },
});

describe('P4 önizleme döngüsü', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  it('iOS bekleme kuralı: cevap 5 sn · 429 5 sn ve sıfırlar · öteki ≥ 5 sn geri çekilme', () => {
    const b = p01Beklemesi(() => 0);
    const h = (tur: TrainHatasi['tur']) => ({ tur } as TrainHatasi);
    expect(b.cevap()).toBe(5000);
    expect([b.hata(h('ulasilamadi')), b.hata(h('ulasilamadi')), b.hata(h('ulasilamadi')), b.hata(h('ulasilamadi')), b.hata(h('ulasilamadi'))]).toEqual([5000, 5000, 5000, 5000, 8000]);
    expect(b.hata(h('sinirli'))).toBe(5000);
    expect(b.hata(h('ulasilamadi'))).toBe(5000); // 429 sayacı sıfırladı
    expect(b.cevap()).toBe(5000);
  });
  it('kalıcı hata döngüyü bitirir; hataBekle kalıbın kuralıyla bekler', async () => {
    const sor = jest.fn(async (): Promise<Sonuc<number>> => ({ hata: { tur: 'hesapGerekli' } }));
    const dur = onizlemeRitmi({ sor, yaz: () => undefined, bekle: () => 5000, hataBekle: () => 5000 });
    await jest.advanceTimersByTimeAsync(60_000);
    expect(sor).toHaveBeenCalledTimes(1);
    dur();
  });
});

// ── Görünüm ─────────────────────────────────────────────────────────────

const turOf = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'tp-sl-tur', durum: 'KAPANDI', sembol: 'BTCUSDT', aralik: '15m', acilisMumMs: null, kapanisMumMs: null,
  karar: { tpAtr: 1, slAtr: 1 }, sonuc: null, netP1x: 766, ucretP1x: 4623, oyuncuKarari: true, kararAni: null, kapatan: null, sinyalId: null,
  olusturuldu: '2026-09-29T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null, ...o,
});
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P01', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: 10, bitenTur: 0, acildi: 'x', bitti: null, turlar: [], karne: null, siradakiTur: null, ...o,
});
const kur = async (o: { sefer?: Sefer; etkin?: boolean; onizleme?: (sorgu: unknown) => Promise<Sonuc<unknown>> }) => {
  const ders = { id: 'P01', kalip: 'tp-sl-tur', sabitler: dersSabitleri('P01'), sonucCumleleri: {} } as unknown as DersDetay;
  const sorgular: unknown[] = [];
  const turAc = jest.fn(async () => null);
  const baglam: KalipBaglami = {
    ders, sefer: o.sefer ?? seferOf(), tur: null, turAc, kararVer: async () => null, okumaHatasi: null, yenidenSor: () => undefined,
    etkin: o.etkin ?? true, gorunurDurum: null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown, sorgu: unknown) => {
      sorgular.push(sorgu);
      const s: Sonuc<unknown> = await (o.onizleme ?? (async (): Promise<Sonuc<unknown>> => ({ veri: onizlemeOf(vaka0()) })))(sorgu);
      if (s.hata) return s;
      const v = coz(s.veri);
      return v === null ? { hata: { tur: 'ulasilamadi' } } : { veri: v };
    }) as KalipBaglami['onizleme'],
  };
  const k = kipSec(ders.sabitler);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipP01 baglam={baglam} izgara={(k as unknown as { izgara: never }).izgara} />); });
  await act(async () => { await Promise.resolve(); });
  return { r, sorgular, turAc };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
/** Yerel (host) düğüm sayısı — bileşen + View aynı testID'yi iki kez saymasın. */
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const var_ = (r: ReactTestRenderer.ReactTestRenderer, id: string) => say(r, id) > 0;

describe('P5 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers(); (i18next as { language: string }).language = 'en'; });
  afterEach(() => jest.useRealTimers());
  olcumlu(serverVar, 'Server')('Server biçimli önizleme üretilmiş okuyucudan geçer', () => {
    const o = onizlemeOf(vaka0());
    expect(onizlemeEtiketle('P01', o)).toEqual({ kalip: 'tp-sl-tur', ders: 'P01', veri: o });
    expect(onizlemeEtiketle('P01', { ...o, plan: { ...o.plan, rrBrut: 'x' } })).toBeNull();
  });
  olcumlu(serverVar, 'Server')('tur öncesi: varsayılan katla sorar; ENTRY/TP/SL çizgisi secenekler\'den; plan, bilet, START ROUND 1', async () => {
    const { r, sorgular } = await kur({});
    expect(sorgular[0]).toEqual({ tpAtr: 1, slAtr: 1 });
    const c = vaka0().beklenen.plan;
    expect((mockGrafik.cizgiler as Array<{ id: string; fiyat: number; stil: string }>).map(x => [x.id, Math.round(x.fiyat * 100) / 100, x.stil]))
      .toEqual([['train.entry', c.entry, 'duz'], ['train.tp', Math.round(c.tp * 100) / 100, 'kesik'], ['train.sl', Math.round(c.sl * 100) / 100, 'noktali']]);
    expect(var_(r, 'p01-plan')).toBe(true);
    expect(var_(r, 'p01-bilet')).toBe(true);
    expect(metin(r)).toContain('START ROUND 1');
    expect(metin(r)).toContain('1 : 1.00');
    expect(say(r, 'p01-iz-bos')).toBe(10);
    // + basışı istek atmaz; çizgi secenekler'den değişir, plan (cevabın katı farklı) çizilmez; sonraki tikte yeni katla sorar.
    await act(async () => { r.root.findByProps({ testID: 'p01-tp-arti' }).props.basildi(); });
    expect(sorgular).toHaveLength(1);
    expect(var_(r, 'p01-plan')).toBe(false);
    const tp = (mockGrafik.cizgiler as Array<{ id: string; fiyat: number }>).find(x => x.id === 'train.tp')!.fiyat;
    expect(Math.round(tp * 100) / 100).toBe(Math.round((c.entry + 1.25 * (c.tp - c.entry)) * 100) / 100);
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect(sorgular[1]).toEqual({ tpAtr: 1.25, slAtr: 1 });
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('etkin değilken (arkada / odak dışı) önizleme sorulmaz; CONNECTING', async () => {
    const { r, sorgular } = await kur({ etkin: false });
    await act(async () => { await jest.advanceTimersByTimeAsync(60_000); });
    expect(sorgular).toHaveLength(0);
    expect(metin(r)).toContain('CONNECTING');
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('hata: bayat çizgi kalmaz; ağ → OFFLINE tuşu; 429 → START açık kalır; hesap → kalıcı, kapalı', async () => {
    for (const [tur, tusMetni, basilir] of [['ulasilamadi', 'OFFLINE', false], ['sinirli', 'START ROUND 1', true], ['hesapGerekli', 'START ROUND 1', false]] as const) {
      const { r } = await kur({ onizleme: async () => ({ hata: { tur } as TrainHatasi }) });
      expect([tur, mockGrafik.cizgiler]).toEqual([tur, []]);
      const tus = r.root.findByProps({ testID: 'p01-tus' });
      expect([tur, tus.props.etiket, tus.props.acik]).toEqual([tur, tusMetni, basilir]);
      await act(async () => { r.unmount(); });
    }
  });
  olcumlu(serverVar, 'Server')('önce cevap, sonra hata: eski önizlemenin çizgisi ve planı ekranda kalmaz', async () => {
    let n = 0;
    const { r } = await kur({ onizleme: async () => (n++ === 0 ? { veri: onizlemeOf(vaka0()) } : { hata: { tur: 'ulasilamadi' } as TrainHatasi }) });
    expect(mockGrafik.cizgiler).toHaveLength(3);
    await act(async () => { await jest.advanceTimersByTimeAsync(5000); });
    expect(mockGrafik.cizgiler).toEqual([]);
    expect(var_(r, 'p01-plan')).toBe(false);
    expect(var_(r, 'p01-onizleme-hata')).toBe(true);
    await act(async () => { r.unmount(); });
  });
  olcumlu(serverVar, 'Server')('START: gövde {tpAtr, slAtr} seçilen katlar; açık tur: önizleme yok, ROUND n OPEN · m:ss, sunucunun canlı sonucu', async () => {
    const { r, turAc } = await kur({});
    await act(async () => { r.root.findByProps({ testID: 'p01-sl-eksi' }).props.basildi(); });
    await act(async () => { r.root.findByProps({ testID: 'p01-tus' }).props.basildi(); });
    expect(turAc).toHaveBeenCalledWith({ tpAtr: 1, slAtr: 0.75 });
    await act(async () => { r.unmount(); });
    const c = vaka0().beklenen.plan;
    const gorunur = {
      ders: 'P01', faz: 'pozisyon', sembol: 'BTCUSDT', yon: 'LONG', atr: 193.3, giris: c.entry, girisMs: Date.now() - 754_000, tp: c.tp, sl: c.sl,
      bitisMs: null, pencereBitisMs: null, baslangic: null, iz: null,
      plan: { hedefNetP1x: 766, stopNetP1x: -10000, rrBrut: 1, rrNet: 0.0766, basaBas: vaka0().beklenen.basaBas },
      canli: { fiyat: (c.entry + c.tp) / 2, zamanMs: Date.now(), acik: { brutP1x: 2694, ucretP1x: 4620, netP1x: -1926, R: -0.19 }, simdiGirersen: null, birakSonrasiAtr: null },
      iv: null, ucretOrani: null, kapatIstegiMs: null, olay: null,
    };
    const acik = turOf({ id: 't4', sira: 4, durum: 'ACIK', netP1x: null, gorunurDurum: gorunur as never, dolumlar: [{ zaman: 'x', fiyat: String(c.entry), adet: '0.27869', yon: 'BUY', ucretP1x: 2310, kaynak: 'x' }] });
    const kapanan = [1, 2, 3].map(i => turOf({ id: `t${i}`, sira: i, netP1x: i === 2 ? -100 : 500 }));
    const s = seferOf({ bitenTur: 3, turlar: [...kapanan, acik] });
    const { r: r2, sorgular } = await kur({ sefer: s });
    expect(sorgular).toHaveLength(0);
    expect(metin(r2)).toContain('ROUND 4 OPEN · 12:34');
    expect(var_(r2, 'p01-acik-tur')).toBe(true);
    expect(metin(r2)).toContain('LIVE RESULT');
    expect(metin(r2)).toContain('-$19.26');
    expect(say(r2, 'p01-iz-kazanc')).toBe(2);
    expect(say(r2, 'p01-iz-kayip')).toBe(1);
    expect(var_(r2, 'p01-iz-acik')).toBe(true);
    expect((mockGrafik.cizgiler as Array<{ id: string }>).map(x => x.id)).toEqual(['train.entry', 'train.tp', 'train.sl']);
    await act(async () => { r2.unmount(); });
  });
  olcumlu(serverVar, 'Server')('TR: tuş ve satırlar iOS baytıyla', async () => {
    (i18next as { language: string }).language = 'tr';
    const { r } = await kur({});
    const tr = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;
    expect(r.root.findByProps({ testID: 'p01-tus' }).props.etiket).toBe(tr['sk.train.p01.tus.baslat'].replace('%@', '1'));
    expect(metin(r)).toContain(tr['sk.train.p01.rr']);
    (i18next as { language: string }).language = 'en';
    await act(async () => { r.unmount(); });
  });
});

describe('P7 kayıt satırları', () => {
  olcumlu(serverVar, 'Server')('tp-sl-tur kayıtlı; ders düzeyinde yalnız P01 oynanır (START), P02 aynen; P01 karne bölümü bağlı', () => {
    expect(KALIP_KAYDI['tp-sl-tur']).not.toBe(KalipIskeleti);
    const d = (id: string, kalip: string) => ({ kalip, sabitler: dersSabitleri(id) });
    expect(['P01', 'P05', 'P11', 'P12'].map(id => dersOynanirMi(d(id, 'tp-sl-tur')))).toEqual([true, true, false, false]);
    expect(dersOynanirMi(d('P02', 'sinyal-seferi'))).toBe(true);
    expect(dersOynanirMi({ kalip: 'cagri', sabitler: {} })).toBe(false);
    const Bolum = KALIP_KARNELERI.P01!;
    expect(Bolum).not.toBeNull();
    // Sunucunun karnesi yokken (n = 0) her sayı «—» (uydurma yok); bölüm P01 karnesini çizer.
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<Bolum ders={{ id: 'P01', kalip: 'tp-sl-tur', sonucCumleleri: {} }} sefer={seferOf()} karne={{ n: 0 }} />); });
    expect(r.root.findAll(n => n.props.testID === 'p01-karne' && typeof n.type === 'string')).toHaveLength(1);
    expect(metin(r)).toContain('Round ledger');
    expect(metin(r)).not.toMatch(/\$\d/);
  });
});

describe('P8 ortak açık tur (P01 · P05 · P11 · P12 tek ev)', () => {
  olcumlu(iosVar, 'iOS')('geri sayım eşiği iOS SKTrainRolSunum.geriSayimEsigi; son dakikada amber', () => {
    const rol = git(IOS, 'CryptoHighway/SK/Train/SKTrainRolSunum.swift')!;
    expect(rol).toMatch(new RegExp(`static let geriSayimEsigi: TimeInterval = ${GERI_SAYIM_ESIGI_SN}\\b`));
    expect([geriSayimRolu(60_000), geriSayimRolu(61_000), geriSayimRolu(null)]).toEqual(['amber', 'metin', 'metin']);
  });
  it('yön P05 işaretin dir\'inden; işaret yoksa long', () => {
    expect([longMu({ karar: { isaret: { dir: -1 } } }), longMu({ karar: { isaret: { dir: 1 } } }), longMu({ karar: {} })]).toEqual([false, true, true]);
  });
  it('P05 bırak: sunucunun birakSonrasiAtr\'ı satırda; P05 canlı yoksa OFFLINE', () => {
    const g = (o: object) => ({ ders: 'P05', faz: 'birak', sembol: 'BTCUSDT', yon: 'LONG', atr: 1, giris: null, girisMs: null, tp: null, sl: null, bitisMs: null, pencereBitisMs: null, baslangic: null, iz: null, plan: null, canli: null, iv: null, ucretOrani: null, kapatIstegiMs: null, olay: null, ...o });
    const ciz = (gd: object) => {
      let r!: ReactTestRenderer.ReactTestRenderer;
      act(() => { r = ReactTestRenderer.create(<AcikTurSatirlari tur={turOf({ durum: 'ACIK', karar: { isaret: { dir: 1 } }, gorunurDurum: gd as never })} atrN={14} />); });
      return metin(r);
    };
    expect(ciz(g({ canli: { fiyat: 1, zamanMs: 1, acik: null, simdiGirersen: null, birakSonrasiAtr: 0.42 } }))).toContain('0.42x ATR');
    expect(ciz(g({}))).toContain('OFFLINE · no live price');
  });
});

describe('P6 doktrin', () => {
  it('kip dosyalarında ders adı yok; istek yolu ve para hesabı yok', () => {
    const kok = path.join(D, 'kalip/tpSlTur');
    for (const f of fs.readdirSync(kok)) {
      const src = fs.readFileSync(path.join(kok, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b/.test(src)]).toEqual([f, false]);
      if (f === 'kip.ts' || f === 'index.tsx') expect([f, /'P(0[1-9]|1[0-8])'/.test(src)]).toEqual([f, false]);
    }
  });
  it('çizgi rolleri iOS SKTrainRolSunum: ENTRY düz veri · TP kesik amber · SL noktalı zarar', () => {
    const c = p01Cizgileri({ gorunur: null, surenVar: false, onizleme: null, tpKat: 1, slKat: 1, adim: 0.25 });
    expect(c).toEqual([]);
    expect([S.seviyeCizgisi('giris', 1), S.seviyeCizgisi('tp', 2), S.seviyeCizgisi('sl', 0)].map(x => [x.id, x.rol, x.stil]))
      .toEqual([['train.entry', 'veri', 'duz'], ['train.tp', 'amber', 'kesik'], ['train.sl', 'zarar', 'noktali']]);
  });
  it('bilet sınırı: SL = giriş ya da giriş = TP çubuk çizmez (sıkı eşitsizlik, iOS `sl < giris < tp`)', () => {
    expect(S.bilet(100, 102, 100, 101)).toBeNull();
    expect(S.bilet(100, 100, 99, 100)).toBeNull();
    expect(S.bilet(100, 102, 99.999, null)).not.toBeNull();
  });
  olcumlu(serverVar, 'Server')('açık turda çizgiler YALNIZ gorunurDurum\'dan (önizleme varsa da)', () => {
    const o = onizlemeOf(vaka0()) as never;
    const g = { faz: 'pozisyon', giris: 1, tp: 3, sl: 0.5 } as never;
    expect(p01Cizgileri({ gorunur: g, surenVar: true, onizleme: o, tpKat: 1, slKat: 1, adim: 0.25 }).map(x => [x.id, x.fiyat]))
      .toEqual([['train.entry', 1], ['train.tp', 3], ['train.sl', 0.5]]);
    expect(p01Cizgileri({ gorunur: null, surenVar: true, onizleme: o, tpKat: 1, slKat: 1, adim: 0.25 })).toEqual([]);
  });
  it('X56 tost: ilk okuma tost çıkarmaz; yalnız yeni olay', () => {
    const o = { anahtar: 'train:x', degerler: {} } as never;
    expect(S.tazeOlay(null, [{ turId: 'a', olay: o }])).toBeNull();
    expect(S.tazeOlay([{ turId: 'a', olay: null }], [{ turId: 'a', olay: o }])?.turId).toBe('a');
    expect(S.tazeOlay([{ turId: 'a', olay: o }], [{ turId: 'a', olay: o }])).toBeNull();
  });
});
