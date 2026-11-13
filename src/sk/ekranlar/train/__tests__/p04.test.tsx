/**
 * R-4 · P04 `bolge` (TRAIN-ESLIK dalga 1) — iOS `SKKalipBolge` + `SKBolgeSunum` ikizine ve Server'a çivili.
 *   C1 saf sunum = iOS `sk_train_p04_545_probe.swift` D1–D10 tabloları (probe'un ELLE yazılı beklenenleri birebir; her tablo
 *      satırının iOS kaynağında DURDUĞU `git show` ile sınanır) + 545 fikstürü üretilmiş okuyucudan geçer + iOS durum/rol tablosu.
 *   C2 olay cümlesi = iOS `sk_train_bolge_536i_fikstur.json` (Server `bolgeOlayCumlesi` biçimi) EN+TR beklenen cümleler + karşı örnekler.
 *   C3 Server: P04 `bolge`, sabitler; durum ve ret listeleri = RN tabloları.
 *   C4 görünüm: bölge satırları (bekleyen · puanlanan · VOID) · odak kartı · boş liste · OFFLINE kilit · olay (tost + vuruş +
 *      ses, bir kez) · çizim isteği · ret satırı · K4 karnesi · TR baytı · başka `bolge` dersi iskelet.
 *   C5 doktrin: P04 dosyalarında istek yolu, `* 100` / `/ 100`, `toUpperCase`, literal renk yok.
 */
import React from 'react';
// X218: süre sınırlı alt süreç (120 sn + SIGKILL; girdisizde stdin kapalı).
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
const mockSoket = { bagli: true };
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: mockSoket.bagli ? 'acik' : 'adres_yok', isConnected: mockSoket.bagli, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));
const mockGrafik: { p: Record<string, unknown> | null } = { p: null };
jest.mock('../grafik/TrainGrafigi', () => ({
  TrainGrafigi: (p: Record<string, unknown>) => { mockGrafik.p = p; return null; },
}));
const mockFx: string[] = [];
jest.mock('../../../fx/fx', () => ({
  fx: {
    eylem: (s: string, h?: string) => { mockFx.push(`eylem:${s}:${h ?? ''}`); },
    sistem: (s: string, h?: string) => { mockFx.push(`sistem:${s}:${h ?? ''}`); },
  },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as B from '../bolge/sunum';
import { BolgeKarnesi, KalipBolge, bolgeOynanirMi, cal, izler, p04Katmanlari } from '../kalip/KalipBolge';
import { gorunurOku } from '../tipler/bolge';
import { cumleMetni } from '../karne/OgretmenCumlesi';
import { kalipKarnesiVarMi } from '../karne/kalipKarnesi';
import { BOLGE_DURUMLARI, BOLGE_RET_NEDENLERI } from '../sozlesme/sunucu';
import type { KalipBaglami } from '../kalip/kayit';
import type { TrainHatasi } from '../servis';
import type { DersDetay, Sefer, Tur } from '../tipler';
import type { TrainGrafikCevirici } from '../grafik/kopru';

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
const PROBE = 'tools/numbers/sk_train_p04_545_probe.swift';
const FIKSTUR_545 = 'tools/numbers/sk_train_p04_545_fikstur.json';
const FIKSTUR_536 = 'tools/numbers/sk_train_bolge_536i_fikstur.json';
const SUNUM = 'CryptoHighway/SK/Train/SKBolgeSunum.swift';
const MODEL = 'CryptoHighway/SK/Train/SKTrainModelleri.swift';
const GORUNUM = 'CryptoHighway/SK/Train/Kalip/SKKalipBolge.swift';
const iosBolgeleri = (): B.Bolge[] => B.bolgeler(gorunurOku({ bolgeler: (JSON.parse(git(IOS, FIKSTUR_545)!) as { bolgeler: Ham[] }).bolgeler, turYeri: null, canli: null }));
/** Probe kaynağında bu satır var mı (boşluklar tek boşluğa indirgenir) — tablo iOS'tan kopyalandı, değiştiyse kırmızı. */
const probedeVar = (src: string, satir: string) => expect([satir, src.replace(/\s+/g, ' ').includes(satir)]).toEqual([satir, true]);

describe('C1 saf sunum = iOS 545 probe', () => {
  olcumlu(iosVar, 'iOS')(`D0–D10 tabloları birebir (iOS ${IOS.ref})`, () => {
    const src = git(IOS, PROBE)!;
    const z = iosBolgeleri();
    expect(z.map(x => x.id)).toEqual(['w1', 'w2', 'e1', 'e2', 'h1', 'b1', 'v1', 'x1']);
    const adIle = new Map(z.map(x => [x.id, x]));

    // D1 durum → olay
    probedeVar(src, '(.wait, nil), (.eval, "degdi"), (.held, "tuttu"), (.broken, "kirildi"), (.flat, "tepkisiz"), (.expired, "sinanmadi"), (.void, "void"),');
    const olayT: Array<[B.BolgeDurumu, B.Olay | null]> = [['wait', null], ['eval', 'degdi'], ['held', 'tuttu'], ['broken', 'kirildi'], ['flat', 'tepkisiz'], ['expired', 'sinanmadi'], ['void', 'void']];
    for (const [st, e] of olayT) expect([st, B.olay(st)]).toEqual([st, e]);

    // D2 ses
    probedeVar(src, '("degdi", "tradeOpen", "medium"), ("tuttu", "win", "successPop"), ("kirildi", "loss", "warning"), ("tepkisiz", "dismiss", "light"), ("sinanmadi", "dismiss", "light"), ("void", "dismiss", "light"),');
    const sesT: Array<[B.Olay, string, string]> = [['degdi', 'tradeOpen', 'medium'], ['tuttu', 'win', 'successPop'], ['kirildi', 'loss', 'warning'], ['tepkisiz', 'dismiss', 'light'], ['sinanmadi', 'dismiss', 'light'], ['void', 'dismiss', 'light']];
    expect(B.OLAYLAR.length).toBe(sesT.length);
    for (const [o, s, h] of sesT) expect([o, B.ses(o)]).toEqual([o, { ses: s, haptik: h }]);

    // D3 olay farkı (bir kez)
    const iz = (id: string, st: B.BolgeDurumu, o: { touchT?: number; resT?: number; bitti?: boolean } = {}): B.Iz =>
      ({ id, turId: 't1', st, touchT: o.touchT ?? null, resT: o.resT ?? null, turBitti: o.bitti ?? false });
    const o1 = [iz('A', 'wait'), iz('B', 'eval', { touchT: 1 })];
    expect(B.yeniOlaylar(null, o1)).toEqual([]);
    expect(B.yeniOlaylar(o1, o1)).toEqual([]);
    expect(B.yeniOlaylar([iz('A', 'wait')], [iz('A', 'wait'), iz('C', 'eval', { touchT: 7 })])).toEqual([]);
    expect(B.yeniOlaylar(o1, [iz('A', 'eval', { touchT: 5 }), iz('B', 'eval', { touchT: 1 })])).toEqual([{ bolgeId: 'A', olay: 'degdi', sesCalar: true }]);
    expect(B.yeniOlaylar([iz('B', 'eval', { touchT: 1 })], [iz('B', 'held', { touchT: 1, resT: 9, bitti: true })])).toEqual([{ bolgeId: 'B', olay: 'tuttu', sesCalar: false }]);
    expect(B.yeniOlaylar([iz('B', 'eval', { touchT: 1, bitti: true })], [iz('B', 'held', { touchT: 1, resT: 9, bitti: true })])[0].sesCalar).toBe(true);
    expect(B.yeniOlaylar([iz('V', 'void')], [iz('V', 'void', { resT: 3 })])).toEqual([{ bolgeId: 'V', olay: 'void', sesCalar: true }]);
    expect(B.yeniOlaylar([iz('A', 'eval', { touchT: 1 })], [iz('A', 'wait', { touchT: 1 })])).toEqual([]);
    const ikili = B.yeniOlaylar([iz('A', 'wait'), iz('B', 'eval', { touchT: 1 })], [iz('A', 'eval', { touchT: 4 }), iz('B', 'broken', { touchT: 1, resT: 8 })]);
    expect(ikili.map(x => x.olay)).toEqual(['degdi', 'kirildi']);
    expect(B.calinacak(ikili)).toBe('kirildi');
    const sessizSon: B.OlayAni[] = [{ bolgeId: 'A', olay: 'degdi', sesCalar: true }, { bolgeId: 'B', olay: 'tuttu', sesCalar: false }];
    expect(B.calinacak(sessizSon)).toBe('degdi');
    expect(B.toastOlayi(sessizSon)?.bolgeId).toBe('B');
    expect([B.calinacak([]), B.toastOlayi([])]).toEqual([null, null]);
    probedeVar(src, 'bak(SKBolgeSunum.calinacak(sessizSon) == .degdi');

    // D4 vuruş
    expect([B.VURUS_SURESI, B.VURUS_TEKRARI, B.TOAST_SURESI]).toEqual([1.2, 2, 4.5]);
    expect([B.vurusKipi(true, false), B.vurusKipi(true, true), B.vurusKipi(false, false)]).toEqual(['ikiVurus', 'tekGecis', 'tekGecis']);
    probedeVar(src, 'let amber: [(Double, Double?)] = [(0, 1), (0.6, 0.25), (1.2, 1), (1.8, 0.25), (2.4, nil), (-0.1, nil), (.nan, nil)]');
    const amber: Array<[number, number | null]> = [[0, 1], [0.6, 0.25], [1.2, 1], [1.8, 0.25], [2.4, null], [-0.1, null], [NaN, null]];
    for (const [tt, e] of amber) {
      const r = B.vurusAmberi(tt);
      if (e === null) expect([tt, r]).toEqual([tt, null]);
      else expect(Math.abs(r! - e)).toBeLessThan(1e-9);
    }

    // D5 bant
    const bas = B.pencereBasMs(1_761_801_000_000, 300, 40);
    expect(bas).toBe(1_761_789_300_000);
    expect(B.pencereBasMs(1, null, 40)).toBeNull();
    probedeVar(src, '("w1", "destek", 0.16), ("w2", "direnc", 0.16), ("e1", "direnc", 0.16), ("e2", "destek", 0.16), ("h1", "soluk", 0.10), ("v1", "soluk", 0.10), ("x1", "soluk", 0.10),');
    const bekBant: Array<[string, B.BantRolu, number]> = [['w1', 'destek', 0.16], ['w2', 'direnc', 0.16], ['e1', 'direnc', 0.16], ['e2', 'destek', 0.16], ['h1', 'soluk', 0.1], ['v1', 'soluk', 0.1], ['x1', 'soluk', 0.1]];
    const bantlar = B.bantlar(z, bas);
    expect(bantlar.map(b => b.id)).toEqual(bekBant.map(b => b[0]));
    bantlar.forEach((b, i) => {
      expect([b.id, b.rol, b.dolgu, b.kesik]).toEqual([bekBant[i][0], bekBant[i][1], bekBant[i][2], false]);
      const k = adIle.get(b.id)!;
      expect([b.ust, b.alt]).toEqual([Math.max(k.y0, k.y1), Math.min(k.y0, k.y1)]);
    });
    expect(B.bantlar(z, null).map(b => b.id)).toEqual(['w1', 'w2', 'e1', 'e2']);
    expect([B.DOLGU_TASLAK, B.TASLAK_DESENI]).toEqual([0.22, [4, 3]]);

    // D6 taslak tarafı (y ekseni)
    probedeVar(src, '(200, 240, 100, .S), (20, 60, 100, .R), (80, 120, 100, .R), (60, 160, 100, .S), (10, 10, nil, nil), (.nan, 1, 5, nil),');
    const taraf: Array<[number, number, number | null, B.BolgeTarafi | null]> = [[200, 240, 100, 'S'], [20, 60, 100, 'R'], [80, 120, 100, 'R'], [60, 160, 100, 'S'], [10, 10, null, null], [NaN, 1, 5, null]];
    for (const [b0, s0, c, e] of taraf) expect([b0, s0, c, B.taslakTarafiY(b0, s0, c)]).toEqual([b0, s0, c, e]);
    // D6b: Server'ın `side`'ı = istemcinin kuralı, iki log ölçekte; RN fiyat ekseni kuralı (`taslakTarafiFiyat`) y kuralıyla aynı.
    for (const [yuk, lo, hi] of [[240, 59000, 67000], [480, 50000, 80000]]) {
      const y = (f: number) => yuk - ((Math.log(f) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * yuk;
      const f = (yy: number) => Math.exp(Math.log(lo) + ((yuk - yy) / yuk) * (Math.log(hi) - Math.log(lo)));
      for (const b of z) {
        expect([b.id, B.taslakTarafiY(y(b.y0), y(b.y1), y(b.lockP))]).toEqual([b.id, b.side]);
        expect([b.id, B.taslakTarafiFiyat(f((y(b.y0) + y(b.y1)) / 2), b.lockP)]).toEqual([b.id, b.side]);
      }
    }

    // D7 ölçek
    probedeVar(src, 'let olcek: [(Double?, Double?, Double?)] = [(3, 4, 0.25), (0, 4, 1), (5, 4, 0), (nil, 4, nil), (1, nil, nil), (1, 0, nil)]');
    const olcek: Array<[number | null, number | null, number | null]> = [[3, 4, 0.25], [0, 4, 1], [5, 4, 0], [null, 4, null], [1, null, null], [1, 0, null]];
    for (const [u, f, e] of olcek) expect([u, f, B.yakinlik(u, f)]).toEqual([u, f, e]);
    probedeVar(src, 'let uzak: [(Double?, Double?, Double?)] = [(0.25, 1, 0.25), (1.5, 1, 1), (0.5, 2, 0.25), (nil, 1, nil), (0.3, nil, nil)]');
    const uzak: Array<[number | null, number | null, number | null]> = [[0.25, 1, 0.25], [1.5, 1, 1], [0.5, 2, 0.25], [null, 1, null], [0.3, null, null]];
    for (const [b0, a, e] of uzak) expect([b0, a, B.uzaklasma(b0, a)]).toEqual([b0, a, e]);

    // D8 odak
    expect(B.odak(z)?.id).toBe('e2');
    expect(B.odak(z.filter(x => x.st !== 'eval'))?.id).toBe('h1');
    expect(B.odak(z.filter(x => x.st === 'wait' || x.st === 'void' || x.st === 'expired'))?.id).toBe('w2');
    expect(B.odak([])).toBeNull();

    // D9 kilit
    const kilit: Array<[boolean, boolean, boolean]> = [[true, false, false], [false, false, true], [true, true, true], [false, true, true]];
    for (const [c, o, e] of kilit) expect([c, o, B.cizimKilitli(c, o)]).toEqual([c, o, e]);

    // D10 değme mumu
    const dm: Array<[number, number | null, number | null, number | null]> = [
      [1_761_800_300_000, 300, 1_761_789_300_000, 1_761_800_100], [1_761_800_299_999, 300, 1_761_789_300_000, 1_761_800_100],
      [1_761_789_000_000, 300, 1_761_789_300_000, null], [1_761_800_300_000, null, 1_761_789_300_000, null], [1_761_800_300_000, 300, null, null],
    ];
    for (const [tt, a, b, e] of dm) expect([tt, B.degmeMumu(tt, a, b)]).toEqual([tt, e]);
    probedeVar(src, '(1_761_789_000_000, 300, 1_761_789_300_000, nil), (1_761_800_300_000, nil, 1_761_789_300_000, nil),');
  });

  olcumlu(iosVar, 'iOS')('durum sözü + rolü, ad, taraf, dokunuş payı = iOS kaynağı', () => {
    const m = git(IOS, MODEL)!;
    for (const st of B.BOLGE_DURUMLARI) {
      const r = new RegExp(`case \\.${st}: return \\("([^"]+)"`).exec(m);
      expect([st, r?.[1]]).toEqual([st, B.DURUM_ANAHTARI[st]]);
    }
    expect(m).toContain('var aktif: Bool { self == .wait || self == .eval }');
    const s = git(IOS, SUNUM)!.replace(/\s+/g, ' ');
    expect(s).toContain('case .wait, .flat, .expired: return .soluk case .eval: return .amber case .held: return SKTrainRolSunum.bolgeSonucRolu(tuttu: true) case .broken: return SKTrainRolSunum.bolgeSonucRolu(tuttu: false) case .void: return SKDefterSunum.durumRolu(.void)');
    expect(B.BOLGE_DURUMLARI.map(B.durumRolu)).toEqual(['soluk', 'amber', 'veri', 'zarar', 'soluk', 'soluk', 'soluk']);
    expect(git(IOS, 'CryptoHighway/SK/Train/SKTrainRolSunum.swift')!.replace(/\s+/g, ' ')).toContain('static func bolgeSonucRolu(tuttu: Bool) -> SKDefterRol { tuttu ? .veri : .zarar }');
    const g = git(IOS, GORUNUM)!.replace(/\s+/g, ' ');
    expect(g).toContain('z.side.rawValue + "\\(z.n)"');
    expect(g).toContain('t == .S ? .rdlVeri : .rdlZarar');
    expect(g).toContain('private static let dokunusPayi: CGFloat = 6');
    expect(B.ad({ side: 'R', n: 2 })).toBe('R2');
    expect([B.tarafRolu('S'), B.tarafRolu('R'), B.DOKUNUS_PAYI, B.dokunusMu(10, 15.9), B.dokunusMu(10, 16)]).toEqual(['veri', 'zarar', 6, true, false]);
    // Ses köprüsü: değdi = Train karar sesi (tradeOpen·medium); öteki üçü tablonun sesi + haptiği.
    mockFx.length = 0;
    for (const o of B.OLAYLAR) cal(o);
    expect(mockFx).toEqual(['eylem:tradeOpen:medium', 'eylem:win:success', 'eylem:loss:uyari', 'sistem:dismiss:light', 'sistem:dismiss:light', 'sistem:dismiss:light']);
  });
});

describe('C2 olay cümlesi = iOS 536-i fikstürü', () => {
  olcumlu(iosVar, 'iOS')('EN+TR beklenen cümleler · karşı örnekler satır üretmez', () => {
    type F = { sablonlar: Record<'en' | 'tr', Record<string, string>>; ornekler: Array<{ ad: string; gorunur: Ham; beklenen: { st: string[]; en: Array<string | null>; tr: Array<string | null> } }>;
      karsiOrnekler: Array<{ ad: string; olay: Ham; sablonEkle?: Record<string, string>; sablonSil?: boolean }> };
    const f = JSON.parse(git(IOS, FIKSTUR_536)!) as F;
    let n = 0;
    for (const o of f.ornekler) {
      const zs = B.bolgeler(gorunurOku(o.gorunur));
      expect([o.ad, zs.map(z => z.st)]).toEqual([o.ad, o.beklenen.st]);
      for (const d of ['en', 'tr'] as const) {
        (i18next as { language: string }).language = d;
        const cumleler = zs.map(z => (z.olay ? cumleMetni(z.olay, f.sablonlar[d]) : null));
        expect([o.ad, d, cumleler]).toEqual([o.ad, d, o.beklenen[d]]);
        n++;
      }
    }
    (i18next as { language: string }).language = 'en';
    for (const k of f.karsiOrnekler) {
      const s = k.sablonSil ? {} : { ...f.sablonlar.en, ...(k.sablonEkle ?? {}) };
      expect([k.ad, cumleMetni(k.olay as never, s)]).toEqual([k.ad, null]);
    }
    expect(n).toBe(6);
  });
});

describe('C3 Server', () => {
  olcumlu(serverVar, 'Server')('P04 bolge; sabitler; durum + ret listeleri', () => {
    const d = JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p04.json')!) as { kalip: string; sabitler: Record<string, { deger: unknown }> };
    expect(d.kalip).toBe('bolge');
    for (const a of ['SYM', 'IV', 'K', 'AWAY', 'FAR', 'TAPH', 'MAXZ']) expect([a, a in d.sabitler]).toEqual([a, true]);
    expect([...BOLGE_DURUMLARI]).toEqual([...B.BOLGE_DURUMLARI]);
    const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
    for (const r of BOLGE_RET_NEDENLERI) expect([r, `sk.train.p04.ret.${r}` in EN]).toEqual([r, true]);
  });
});

// ── Görünüm ─────────────────────────────────────────────────────────────

const SABITLER = { SYM: { deger: 'BTCUSDT' }, IV: { deger: '5m' }, K: { deger: 6 }, AWAY: { deger: 1 }, FAR: { deger: 4 }, TAPH: { deger: 0.25 } } as unknown as DersDetay['sabitler'];
const SABLON_EN = { tuttu: '{{zone}} held.', kirildi: '{{zone}} broke.', tepkisiz: '{{zone}} did not react.', sinanmadi: '{{zone}} was not tested.' };
const dersOf = (id = 'P04'): DersDetay => ({ id, kalip: 'bolge', sabitler: SABITLER, sonucCumleleri: SABLON_EN } as unknown as DersDetay);
const turOf = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'bolge', durum: 'ACIK', sembol: 'BTCUSDT', aralik: '5m', acilisMumMs: null, kapanisMumMs: null,
  karar: {}, sonuc: null, netP1x: null, ucretP1x: 0, oyuncuKarari: true,
  kararAni: null, kapatan: null, sinyalId: null, olusturuldu: '2026-10-01T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null, ...o,
});
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P04', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: null, bitenTur: 0, acildi: '2026-10-01T09:00:00.000Z', bitti: null,
  turlar: [], karne: null, siradakiTur: null, p03Izleme: null, ...o,
});
const bolge = (o: Ham = {}): Ham => ({
  id: 'z1', n: 1, round: 1, y0: 63000, y1: 63100, side: 'S', st: 'wait', turns: 2, lockT: 1761800060000, bitisMs: Date.now() + 20 * 3_600_000,
  touchT: null, resT: null, closes: null, lockP: 64600, touchP: null, atr: 120, wAtr: 0.83, dAtr: 12.5, best: null, bestAtr: null,
  tutmaEsigi: 63220, kirilmaKapanisi: 63000, puanMumu: 6, uzaklik: { fiyat: 1500, atr: 3 }, olay: null, ...o,
});
const gd = (bolgeler: Ham[], canli: Ham | null = { fiyat: 64600, zamanMs: Date.now() }) => ({ bolgeler, turYeri: null, canli });
const DEGDI = { anahtar: 'train:p04.olay.degdi', degerler: { p1: { tur: 'metin', deger: 'R2', ondalik: 0 }, p2: { tur: 'fiyat', deger: 64987.5, ondalik: 0 }, p3: { tur: 'sayi', deger: 6, ondalik: 0 } } };

const acik: ReactTestRenderer.ReactTestRenderer[] = [];
const kur = async (o: { sefer: Sefer; ders?: DersDetay; turAc?: (k: unknown) => Promise<TrainHatasi | null> }) => {
  const acilan: unknown[] = [];
  const baglam = (sefer: Sefer): KalipBaglami => ({
    ders: o.ders ?? dersOf(), sefer, tur: null,
    turAc: async k => { acilan.push(k); return o.turAc ? o.turAc(k) : null; },
    kararVer: async () => null, okumaHatasi: null, yenidenSor: () => undefined, etkin: true, gorunurDurum: null, sunucuAcar: false,
    onizleme: (async () => ({ hata: { tur: 'bulunamadi' } })) as unknown as KalipBaglami['onizleme'],
  });
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipBolge baglam={baglam(o.sefer)} />); });
  acik.push(r);
  const guncelle = async (s: Sefer) => { await act(async () => { r.update(<KalipBolge baglam={baglam(s)} />); }); };
  return { r, acilan, guncelle };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
const TR = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;
const grafik = () => mockGrafik.p as { sembol: string; aralik: string; cizgiler: Array<{ id: string; stil: string; fiyat: number }>; bantlar: Array<{ id: string; dolguOpakligi: number; etiket: string | null }>; noktalar: Array<{ id: string; zamanSn: number }>; cevirici: TrainGrafikCevirici };

describe('C4 görünüm', () => {
  beforeEach(() => { (i18next as { language: string }).language = 'en'; mockGrafik.p = null; mockSoket.bagli = true; mockFx.length = 0; });
  afterEach(() => { act(() => { while (acik.length) acik.pop()!.unmount(); }); });

  it('bekleyen + puanlanan + VOID: satırlar, odak kartı, grafik katmanları', async () => {
    const touchT = Date.now() - 60_000;
    const zs = [
      bolge(),
      bolge({ id: 'z2', n: 2, side: 'R', st: 'eval', y0: 65000, y1: 65150, bitisMs: null, touchT, touchP: 64987.5, closes: 2, best: 30, bestAtr: 0.25, tutmaEsigi: 64880, kirilmaKapanisi: 65150, uzaklik: null, olay: DEGDI }),
      bolge({ id: 'z3', n: 3, st: 'void', bitisMs: null, resT: Date.now() - 1000, uzaklik: null, olay: { anahtar: 'train:p04.olay.void', degerler: { p1: { tur: 'metin', deger: 'S3', ondalik: 0 } } } }),
    ];
    const { r } = await kur({ sefer: seferOf({ turlar: [turOf({ gorunurDurum: gd(zs) as never })] }) });
    const m = metin(r);
    expect(say(r, 'p04-bolge')).toBe(3);
    expect(say(r, 'p04-izliyor')).toBe(1);
    expect(m).toContain('ZONE S1');
    expect(m).toContain('$63,000.00 – $63,100.00');
    expect(m).toContain('EARLIER TURNS · 2');
    expect(m).toContain('$1,500.00 · 3x ATR');
    expect(m).toContain('0.25 / 1.00 ATR');
    expect(m).toContain('SCORING · 2/6 CANDLES');
    expect(m).toContain('R2 touched at $64,988. Scoring over the next 6 candles.');
    expect(m).toContain('S3: no price record for one minute. VOID, no points.');
    expect(m).toContain('VOID · NO DATA');
    expect(m).toMatch(/TIME LEFT · (19:59:\d\d|20:00:00)/);
    expect(say(r, 'p04-odak')).toBe(1);
    expect(r.root.findAll(n => n.props.testID === 'p04-odak' && typeof n.type !== 'string')[0].props.baslik).toBe('R2 · RESISTANCE');
    const k = grafik();
    expect([k.sembol, k.aralik]).toEqual(['BTC', '5m']); // X199: grafik taban sembol (iOS `SKKalipBolge.sembol` temizle)
    expect(k.bantlar.map(b => [b.id, b.dolguOpakligi, b.etiket])).toEqual([['z1', 0.16, 'S1'], ['z2', 0.16, 'R2'], ['z3', 0.1, 'S3']]);
    expect(k.cizgiler.map(c => [c.id, c.stil])).toEqual([
      ['train.bolge.z1.ust', 'duz'], ['train.bolge.z1.alt', 'duz'], ['train.bolge.z2.ust', 'duz'], ['train.bolge.z2.alt', 'duz'],
      ['train.bolge.z3.ust', 'duz'], ['train.bolge.z3.alt', 'duz'], ['train.bolge.z2.esik', 'kesik'],
    ]);
    expect(k.noktalar.map(p => [p.id, p.zamanSn])).toEqual([['train.bolge.z2.degme', Math.floor(touchT / 1000 / 300) * 300]]);
    expect(k.cevirici).toBeDefined();
    expect(say(r, 'p04-kilit')).toBe(0);
    expect(m).toContain('Tested so far: 0.');
    expect(m).toContain('A single tap draws a 0.25 ATR zone.');
  });

  it('boş liste · OFFLINE kilit (WS yok / taze fiyat yok) · bekleyende OFFLINE satırı', async () => {
    const bos = await kur({ sefer: seferOf() });
    expect(say(bos.r, 'p04-bos')).toBe(1);
    expect(metin(bos.r)).toContain(EN['sk.train.p04.bos.baslik']);
    expect(say(bos.r, 'p04-kilit')).toBe(0);
    mockSoket.bagli = false;
    const ws = await kur({ sefer: seferOf() });
    expect(say(ws.r, 'p04-kilit')).toBe(1);
    expect(metin(ws.r)).toContain(EN['sk.train.p04.kilit']);
    mockSoket.bagli = true;
    const fiyatsiz = await kur({ sefer: seferOf({ turlar: [turOf({ gorunurDurum: gd([bolge({ uzaklik: null })], null) as never })] }) });
    expect(say(fiyatsiz.r, 'p04-kilit')).toBe(1);
    expect(say(fiyatsiz.r, 'tpsl-canli-yok')).toBe(1);
    const bitti = await kur({ sefer: seferOf({ durum: 'BITTI' }) });
    expect([say(bitti.r, 'p04-kilit'), say(bitti.r, 'p04-bos')]).toEqual([0, 0]);
  });

  it('olay: açılışta yok; değme → tost + vuruş + tradeOpen; ikinci okuma tekrar etmez; turu kapatan okumada ses yok', async () => {
    const z1 = bolge({ id: 'z2', n: 2, side: 'R', y0: 65000, y1: 65150 });
    const s0 = seferOf({ turlar: [turOf({ gorunurDurum: gd([z1]) as never })] });
    const { r, guncelle } = await kur({ sefer: s0 });
    expect([say(r, 'p04-toast'), say(r, 'p04-vurus'), mockFx.length]).toEqual([0, 0, 0]);
    const degdi = bolge({ id: 'z2', n: 2, side: 'R', y0: 65000, y1: 65150, st: 'eval', touchT: Date.now(), touchP: 64987.5, closes: 0, bestAtr: 0, uzaklik: null, olay: DEGDI });
    const s1 = seferOf({ turlar: [turOf({ gorunurDurum: gd([degdi]) as never })] });
    await guncelle(s1);
    expect(say(r, 'p04-toast')).toBe(1);
    expect(metin(r)).toContain('R2 touched at $64,988.');
    expect(say(r, 'p04-vurus')).toBe(1);
    expect(mockFx).toEqual(['eylem:tradeOpen:medium']);
    await guncelle(seferOf({ turlar: [turOf({ gorunurDurum: gd([degdi]) as never })] }));
    expect(mockFx).toEqual(['eylem:tradeOpen:medium']);
    const tuttu = { ...degdi, st: 'held', resT: Date.now(), olay: { anahtar: 'tuttu', degerler: { zone: { tur: 'metin', deger: 'R2', ondalik: 0 } } } };
    await guncelle(seferOf({ turlar: [turOf({ durum: 'KAPANDI', gorunurDurum: gd([tuttu]) as never })] }));
    expect(metin(r)).toContain('R2 held.');
    expect(mockFx).toEqual(['eylem:tradeOpen:medium']);
    // izler: bitmiş tur bayrağı sunucunun durumundan.
    expect(izler(seferOf({ turlar: [turOf({ durum: 'KAPANDI', gorunurDurum: gd([tuttu]) as never })] }))[0].turBitti).toBe(true);
  });

  it('çizim: sürükle → iki fiyat, dokun → dokunus; yalnız motorun çevirisi; ret 400 kırmızı satır', async () => {
    const { r, acilan } = await kur({
      sefer: seferOf({ turlar: [turOf({ gorunurDurum: gd([bolge()]) as never })] }),
      turAc: async () => ({ tur: 'bolgeReddi', neden: 'FIYATI_KAPSIYOR' } as TrainHatasi),
    });
    const cev = grafik().cevirici;
    jest.spyOn(cev, 'fiyatSor').mockImplementation(async y => 60000 + y);
    jest.spyOn(cev, 'fiyat').mockImplementation(y => 60000 + y);
    const yuzey = r.root.findAll(n => n.props.testID === 'p04-cizim' && typeof n.type === 'string')[0];
    const olay = (y: number, ts: number, onceki = y) => {
      const t0 = { touchActive: true, startPageX: 0, startPageY: onceki, startTimeStamp: 0, currentPageX: 0, currentPageY: y, currentTimeStamp: ts, previousPageX: 0, previousPageY: onceki, previousTimeStamp: ts - 1 };
      return { nativeEvent: { locationY: y, pageY: y, touches: [{}], changedTouches: [{}] }, touchHistory: { numberActiveTouches: 1, indexOfSingleActiveTouch: 0, mostRecentTimeStamp: ts, touchBank: [t0] } };
    };
    await act(async () => { yuzey.props.onResponderGrant(olay(100, 1)); });
    await act(async () => { yuzey.props.onResponderMove(olay(140, 2, 100)); });
    expect(say(r, 'p04-taslak')).toBe(1);
    expect(metin(r)).toContain('SUPPORT?');
    await act(async () => { yuzey.props.onResponderRelease(olay(140, 3)); await Promise.resolve(); await Promise.resolve(); });
    await act(async () => { await new Promise(res => setImmediate(res)); });
    expect(acilan).toEqual([{ cizim: { a: 60100, b: 60140, dokunus: false } }]);
    expect(say(r, 'p04-hata')).toBe(1);
    expect(metin(r)).toContain(EN['sk.train.p04.ret.FIYATI_KAPSIYOR']);
    await act(async () => { yuzey.props.onResponderGrant(olay(50, 4)); });
    await act(async () => { yuzey.props.onResponderRelease(olay(50, 5)); await Promise.resolve(); });
    await act(async () => { await new Promise(res => setImmediate(res)); });
    expect(acilan[1]).toEqual({ cizim: { a: 60050, b: 60050, dokunus: true } });
  });

  it('çizim kilitliyken (WS yok) dokunuş istek kurmaz', async () => {
    mockSoket.bagli = false;
    const { r, acilan } = await kur({ sefer: seferOf({ turlar: [turOf({ gorunurDurum: gd([bolge()]) as never })] }) });
    const yuzey = r.root.findAll(n => n.props.testID === 'p04-cizim' && typeof n.type === 'string')[0];
    expect(yuzey.props.onStartShouldSetResponder?.({ nativeEvent: {}, touchHistory: { numberActiveTouches: 1, indexOfSingleActiveTouch: 0, mostRecentTimeStamp: 0, touchBank: [] } })).toBe(false);
    expect(acilan).toEqual([]);
  });

  it('TR baytı: satırlar ve odak kartı katalogdan', async () => {
    (i18next as { language: string }).language = 'tr';
    const { r } = await kur({ sefer: seferOf({ turlar: [turOf({ gorunurDurum: gd([bolge()]) as never })] }) });
    const m = metin(r);
    expect(m).toContain(TR['sk.train.p04.uzaklik']);
    expect(m).toContain(TR['sk.train.p04.tutmaEsigi']);
    expect(m).toContain('BÖLGE S1');
    expect(m).toContain('$63.000,00 – $63.100,00');
    expect(m).toContain(TR['sk.train.p04.taraf.S']);
  });

  it('bolge kalıbıyla gelen başka ders (ör. P17 kimliği) dürüst iskelet; P04 karne bölümü anahtarda yok (tur kısmında)', async () => {
    const { r } = await kur({ sefer: seferOf(), ders: dersOf('P17') });
    expect(say(r, 'train-kalip-iskelet')).toBe(1);
    expect(say(r, 'kalip-p04')).toBe(0);
    expect([bolgeOynanirMi('P04'), bolgeOynanirMi('P17'), bolgeOynanirMi(undefined)]).toEqual([true, false, false]);
    expect(kalipKarnesiVarMi('P04')).toBe(false);
  });

  it('K4 karnesi: BÖLGE · BOY · ARA · DÖN. · SONUÇ; bozuk satır atlanır; boşsa çizilmez', () => {
    const sonuc = { bolgeler: [
      { ad: 'S1', side: 'S', wAtr: 0.4, dAtr: 1.8, turns: 2, st: 'held' }, { ad: 'R2', side: 'R', wAtr: 0.12, dAtr: 1.1, turns: 0, st: 'broken' },
      { ad: 'S3', side: 'S', turns: 1, st: 'flat' }, { ad: 'X', side: 'Q', turns: 1, st: 'held' },
      { ad: 'Y', side: 'S', turns: 1, st: 'zzz' }, { ad: 'Z', side: 'S', st: 'held' },
    ] };
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<BolgeKarnesi tur={{ sonuc } as never} />); });
    acik.push(r);
    expect(say(r, 'p04-karne-satiri')).toBe(3);
    const m = metin(r);
    for (const s of ['ZONE', 'TALL', 'GAP', 'TURNS', 'RESULT', '0.40', '1.8', '0.12', '1.1', 'HELD', 'BROKEN', 'NO REACTION', '—', EN['sk.train.p04.tablo.not']]) expect([s, m.includes(s)]).toEqual([s, true]);
    act(() => { r = ReactTestRenderer.create(<BolgeKarnesi tur={{ sonuc: {} } as never} />); });
    expect(r.toJSON()).toBeNull();
  });

  it('yeni sefer = yeniden açılış: önceki seferin izi olay üretmez', async () => {
    const { guncelle } = await kur({ sefer: seferOf({ turlar: [turOf({ gorunurDurum: gd([bolge()]) as never })] }) });
    await guncelle(seferOf({ id: 's2', turlar: [turOf({ gorunurDurum: gd([bolge({ st: 'eval', touchT: Date.now(), touchP: 63100, closes: 0, uzaklik: null })]) as never })] }));
    expect(mockFx).toEqual([]);
  });

  olcumlu(serverVar, 'Server')('K4 satırları = Server p04 vektörünün pilot f4 tablosu (gerçek mumla yargılanmış round 1)', () => {
    const v = JSON.parse(git(SERVER, 'tests/sk/train/vektorler/p04.json')!) as { tur: { beklenen: { son: Ham[]; f4: { satirlar: string[] } } } };
    const sonuc = { bolgeler: v.tur.beklenen.son.filter(z => z.round === 1).map(z => ({ ad: `${z.side}${z.n}`, side: z.side, wAtr: z.wAtr, dAtr: z.dAtr, turns: z.turns, st: z.st })) };
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<BolgeKarnesi tur={{ sonuc } as never} />); });
    acik.push(r);
    const yazilar = r.root.findAll(n => (n.type as unknown) === 'Text').map(n => n.props.children).filter((c): c is string => typeof c === 'string');
    expect(yazilar.slice(0, v.tur.beklenen.f4.satirlar.length)).toEqual(v.tur.beklenen.f4.satirlar);
  });

  it('p04Katmanlari: önceki turun pencere dışı sonucu bant değil', () => {
    const tum = B.bolgeler(gorunurOku(gd([bolge({ st: 'held', resT: 1, bitisMs: null })])));
    expect(p04Katmanlari({ tum, acik: [], aralikSn: 300, simdiMs: Date.now(), renk: x => x }).bantlar).toEqual([]);
  });
});

describe('C6 kayıt satırları', () => {
  it('bolge kayıtlı; ders düzeyinde yalnız P04 oynanır; karnenin tur bölümü P04 tablosunu çizer', () => {
    const { KALIP_KAYDI, KalipIskeleti } = require('../kalip/kayit') as typeof import('../kalip/kayit');
    const { dersOynanirMi, oynanirMi } = require('../bicim') as typeof import('../bicim');
    const { TrainKarne } = require('../karne/TrainKarne') as typeof import('../karne/TrainKarne');
    expect(KALIP_KAYDI.bolge).toBe(KalipBolge);
    expect(KALIP_KAYDI.bolge).not.toBe(KalipIskeleti);
    expect(oynanirMi('bolge')).toBe(true);
    expect([dersOynanirMi({ id: 'P04', kalip: 'bolge', sabitler: {} }), dersOynanirMi({ id: 'P17', kalip: 'bolge', sabitler: {} }), dersOynanirMi({ kalip: 'bolge', sabitler: {} })])
      .toEqual([true, false, false]);
    const tur = turOf({ durum: 'KAPANDI', netP1x: 0, sonuc: { bolgeler: [{ ad: 'S1', side: 'S', wAtr: 0.4, dAtr: 1.8, turns: 2, st: 'held' }] } });
    let r!: ReactTestRenderer.ReactTestRenderer;
    act(() => { r = ReactTestRenderer.create(<TrainKarne sefer={seferOf({ durum: 'BITTI' })} tur={tur} ders={{ id: 'P04', kalip: 'bolge', sonucCumleleri: {} }} />); });
    expect(say(r, 'p04-karne')).toBe(1);
    act(() => { r.update(<TrainKarne sefer={seferOf({ durum: 'BITTI' })} tur={{ ...tur, kalip: 'cagri' }} ders={{ id: 'P03', kalip: 'cagri', sonucCumleleri: {} }} />); });
    expect(say(r, 'p04-karne')).toBe(0);
    r.unmount();
  });
});

describe('C5 doktrin', () => {
  it('P04 dosyalarında istek yolu, yüzde çarpanı, toUpperCase, literal renk yok', () => {
    for (const f of ['kalip/KalipBolge.tsx', 'bolge/sunum.ts']) {
      const src = fs.readFileSync(path.join(D, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|toUpperCase|#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(src)]).toEqual([f, false]);
    }
  });
});
