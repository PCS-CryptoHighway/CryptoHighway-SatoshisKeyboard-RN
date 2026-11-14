/**
 * R-18 · P18 `akis` (TRAIN-ESLIK dalga 2, yayın kapısındaki ders) — iOS `SKKalipAkis` + `SKP18Parcalari` + `SKP18Karnesi` +
 * `SKP18PiyasaTablosu` ikizine (iOS `sk` d2cb76cb = X224; ref `SK_IOS_X195_REF` ile ezilebilir) ve Server'a çivili.
 *   X224 (KARAR 158): kısa adet + çift · pencereGecerli · fiyatBirimi · cipAlti · üç hücre · «This window» üç satır · çip 2. satırı.
 *   T1 kapı = iOS probe'u `sk_p18_akis_probe.swift` (ritim · pencere başı · kendiliğinden kart kapısı · idem kapsamı · şerit ekseni ·
 *      X194 geri çekilme 2·4·8 · X195 şerit süzgeci + «This window») elle aktarıldı; P18-SAF, probe, parçalar, kalıp, karne, tablo,
 *      iki fikstür sha ile çivili. X194: RN `yinelenirMi` kümesi = iOS `SKTrainHatasi.yinelenir` − `istemde` (RN'de iptal hata üretmez).
 *   T2 sunum = iOS `sk_p18_t9_probe` fikstürü (Server Zod'undan geçmiş): okuyucular, X196 ölçü satırı, piyasa sayımı + PAY, gövdeler.
 *   T3 Server: P18 `akis` `denetimli` (K3: oynanır değil); sabitler = iOS vitrin dersi; kart durumları / okumalar Server listeleri.
 *   T4 görünüm (iOS vitrin fikstürü): PENCERE (X195 şerit dolu, pencereye süzülü, «This window» görünür) · KAYIT (deneme, satır gizli) ·
 *      ÇAĞRI (dört tuş → gövde, WINDOW_CLOSED tek satır) · kilitli son kart (X196) · ÇEVRİMDIŞI · kendiliğinden kart (tek istek,
 *      X194 geri çekilme, 409 yinelenmez) · piyasa tablosu · karne.
 *   T5 oynatıcı: X193 kendiliğinden kart sessiz (`kartSessizMi`) · idem kapsamı · 2 sn ritim (`ritimMs`). T6 doktrin + kayıt.
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: 'bagli', isConnected: true, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));
const mockGrafik: { p: Array<Record<string, unknown>> } = { p: [] };
jest.mock('../grafik/TrainGrafigi', () => ({
  TrainGrafigi: (p: Record<string, unknown>) => { mockGrafik.p.push(p); return null; },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as A from '../kalip/akis/sunum';
import { FIYAT_TIK_MS, KalipAkis } from '../kalip/KalipAkis';
import { kisaAdet, kisaAdetCifti } from '../../../sayi/sayi';
import { fiyatDeposu } from '../../../../providers/Price/fiyatDeposu';
import { P18FarkSeridi, P18Karnesi, seritGeometrisi } from '../kalip/akis/P18Parcalar';
import { KALIP_KAYDI, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi, oynanirMi } from '../bicim';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import { idemKapsami, ritimMs } from '../DersOynatici';
import { gorunurOku, izlemeOku, kararOku, karneOku, onizlemeOku } from '../tipler/akis';
import { yinelenirMi, type TrainHatasi } from '../servis';
import { dersCoz, seferCoz, type HamNesne, type Sefer } from '../tipler';

const D = path.resolve(__dirname, '..');
const IOS = kardesKaynak('IOS');
const SERVER = kardesKaynak('Server');
/** iOS ikizi: varsayılan ref = iOS X224 d2cb76cb (KARAR 158; önceki dd9a09f9 = X195 + X196 + X200 + X211 + X210 inişi). */
const X195 = { kok: IOS.kok, ref: process.env.SK_IOS_X195_REF ?? 'd2cb76cb' }; // sk-x195 X195 + X196 (046485ac) · X200 (407f9ae8) · sk-x211 X211 (0bcd01ce) + X210 (4a783bda)
const git = (k: { kok: string; ref: string }, yol: string): string | null => {
  const r = spawnSync('git', ['-C', k.kok, 'show', `${k.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const iosVar = spawnSync('git', ['-C', IOS.kok, 'cat-file', '-e', `${X195.ref}^{commit}`]).status === 0;
const serverVar = spawnSync('git', ['-C', SERVER.kok, 'rev-parse', '--git-dir']).status === 0;
const olcumlu = (kosul: boolean, ad: string) => (baslik: string, f: () => Promise<void> | void) =>
  (kosul ? it : it.skip)(`${baslik}${kosul ? '' : ` — ⚪ ölçülemedi (${ad} yok)`}`, async () => { await f(); });
const dilde = (d: 'en' | 'tr') => { (i18next as { language: string }).language = d; };
const sha12 = (s: string) => crypto.createHash('sha256').update(s, 'utf8').digest('hex').slice(0, 12);
const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
const TR = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;
afterEach(() => dilde('en'));

// ── T1 · kapı (iOS sk_p18_akis_probe) ─────────────────────────────────────

describe('T1 kapı = iOS sk_p18_akis_probe (X195 dalı)', () => {
  olcumlu(iosVar, 'iOS X195')(`T1a aktarılan bloklar ref'tekiler (iOS ${X195.ref}; değişirse yeniden aktar)`, () => {
    const P = git(X195, 'CryptoHighway/SK/Train/SKP18Parcalari.swift')!;
    expect({
      saf: sha12(/\/\/ P18-SAF:BAS[^\n]*\n([\s\S]*?)\/\/ P18-SAF:SON/.exec(P)![1]),
      parca: sha12(P),
      kalip: sha12(git(X195, 'CryptoHighway/SK/Train/Kalip/SKKalipAkis.swift')!),
      karne: sha12(git(X195, 'CryptoHighway/SK/Train/SKP18Karnesi.swift')!),
      tablo: sha12(git(X195, 'CryptoHighway/SK/Train/SKP18PiyasaTablosu.swift')!),
      probe: sha12(git(X195, 'tools/numbers/sk_p18_akis_probe.swift')!),
      t9probe: sha12(git(X195, 'tools/numbers/sk_p18_t9_probe.swift')!),
      t9: sha12(git(X195, 'tools/numbers/sk_p18_t9_fikstur.json')!),
      vitrin: sha12(git(X195, 'tools/numbers/sk_p18_vitrin_fikstur.json')!),
    }).toEqual({ saf: '63de23efe148', parca: 'af86610c56c5', kalip: 'a6c713e9c26a', karne: 'af0811560178', tablo: '3416d4e396da', probe: '0b3044aff377', t9probe: 'cb1d8fa73c98', t9: '99172234601f', vitrin: 'ccf780592481' });
  });

  const win = 900_000;
  const W = Math.floor(1_762_000_200_000 / win) * win;
  const kapanis = W + win;

  it('ritim: kapanışa dek 1–15 sn, kapanıştan sonraki 30 sn 2 sn, yalnız PENCERE/KAYIT', () => {
    for (const d of ['PENCERE', 'KAYIT']) {
      expect([A.ritim(d, W, win, kapanis - 600_000), A.ritim(d, W, win, kapanis - 4_000), A.ritim(d, W, win, kapanis - 200), A.ritim(d, W, win, kapanis), A.ritim(d, W, win, kapanis + 30_000), A.ritim(d, W, win, kapanis + 30_001)])
        .toEqual([15, 4, 1, 2, 2, null]);
    }
    for (const d of ['CAGRI', 'KILITLI', 'SECILMEDI', 'VOID', '·bilinmeyen·']) expect(A.ritim(d, W, win, kapanis + 1_000)).toBeNull();
    expect([A.ritim(null, W, win, kapanis), A.ritim('PENCERE', null, win, kapanis), A.ritim('PENCERE', W, null, kapanis), A.ritim('PENCERE', W, 0, kapanis)]).toEqual([null, null, null, null]);
    expect([A.pencereBasi(W + 123_456, win), A.pencereBasi(kapanis, win)]).toEqual([W, kapanis]);
  });

  it('kendiliğinden kart kapısı: her koşul tek başına kapatır', () => {
    const ac = (o: Partial<Parameters<typeof A.kartAcilir>[0]> = {}) => A.kartAcilir({ seferAcik: true, okumaDustu: false, etkinVar: false, kartlarW: [], pencere: W, denenen: new Set(), ...o });
    expect([ac(), ac({ seferAcik: false }), ac({ okumaDustu: true }), ac({ etkinVar: true }), ac({ kartlarW: [W - win, W] }), ac({ kartlarW: [W - win] }), ac({ denenen: new Set([W]) }), ac({ pencere: 0 })])
      .toEqual([true, false, false, false, false, true, false, false]);
  });

  it('idem kapsamı (N1): kart ve seçim ayrı; kapsam eylemin kartıyla değişir', () => {
    const K = A.idemKapsami;
    expect(K('kart', W, W)).not.toBe(K('sec', W, W));
    expect(K('kart', null, W - win)).toBe(K('kart', null, W - win));
    expect(K('kart', null, W - win)).not.toBe(K('kart', null, W));
    expect(K('kart', null, null)).not.toBe(K('kart', null, W));
    expect(K('sec', W, W)).not.toBe(K('sec', W + win, W + win));
    expect(K('sec', W, W - win)).toBe(K('sec', W, W));
    expect([K(null, W, W), K('ac', W, W)]).toEqual(['', 'ac']);
    expect([A.seritEkseni(W, win), A.seritEkseni(W, null)]).toEqual([[W, W + 840_000], null]);
  });

  it('X194 kart geri çekilmesi 2 · 4 · 8 sn, tavan 4, kalıcı sonuç yinelenmez', () => {
    expect([A.kartGeriCekilme(true, 1), A.kartGeriCekilme(true, 2), A.kartGeriCekilme(true, 3), A.kartGeriCekilme(true, A.KART_DENEME_TAVANI), A.kartGeriCekilme(false, 1), A.kartGeriCekilme(true, 0)])
      .toEqual([2, 4, 8, null, null, null]);
    expect(A.KART_DENEME_TAVANI).toBe(4);
  });

  olcumlu(iosVar, 'iOS X195')('X194 yinelenir kümesi = iOS SKTrainHatasi.yinelenir − istemde (RN iptali hata üretmez)', () => {
    const sv = git(X195, 'CryptoHighway/SK/Train/SKTrainServisi.swift')!;
    const ios = [.../var yinelenir: Bool \{([^\n]*)\}/.exec(sv)![1].matchAll(/\.(\w+)/g)].map(m => m[1]).sort();
    expect(ios).toEqual(['eszamanli', 'istemde', 'sinirli', 'ulasilamadi']);
    const turler: TrainHatasi['tur'][] = ['fiyatYok', 'gostergeYok', 'saatOturuyor', 'fundingBekliyor', 'kilitli', 'ertesiGun', 'pencereKapali', 'turKapali', 'seferKapali',
      'gecersizKarar', 'eszamanli', 'bolgeReddi', 'kabulRetReddi', 'rejimReddi', 'kutuDegisti', 'ikiliReddi', 'pencereEski', 'pencereKullanildi', 'kartAcik', 'hazirDegil',
      'bulunamadi', 'modulKapali', 'hesapGerekli', 'sinirli', 'istekReddi', 'ulasilamadi'];
    const rn = turler.filter(x => yinelenirMi({ tur: x } as TrainHatasi)).sort();
    expect(rn).toEqual(ios.filter(x => x !== 'istemde'));
    expect(fs.readFileSync(path.join(D, 'servis.ts'), 'utf8')).not.toMatch(/istemde/);
  });

  it('X195 şerit: PENCERE kartında nöbet şeridi pencereye süzülür; kapanışta sıçramasız; «This window» yalnız kartsız/PENCERE', () => {
    const N = (m: number, v: number | null) => ({ dakikaMs: W + m * 60_000, birikimli: v });
    const onceki = [{ dakikaMs: W - 120_000, birikimli: 40 }, { dakikaMs: W - 60_000, birikimli: 55 }];
    const pencere = [N(0, 3), N(1, -2.5), N(2, 7)];
    const olusan = N(3, 9);
    const S = A.seritNoktalari;
    expect(S(null, win, [...onceki, ...pencere], olusan)).toEqual([...onceki, ...pencere, olusan]);
    expect(S({ W, durum: 'PENCERE', seri: [] }, win, [...onceki, ...pencere], olusan)).toEqual([...pencere, olusan]);
    expect(S({ W, durum: 'PENCERE', seri: [] }, win, [...onceki, ...pencere, N(15, 1)], null)).toEqual(pencere);
    expect(S({ W, durum: 'PENCERE', seri: [] }, null, [...onceki, ...pencere], null)).toEqual(pencere);
    const tamPencere = Array.from({ length: 15 }, (_, i) => N(i, i - 4));
    expect(S({ W, durum: 'PENCERE', seri: [] }, win, [...onceki, ...tamPencere], null)).toEqual(S({ W, durum: 'KAYIT', seri: tamPencere }, win, [...onceki, ...tamPencere], null));
    expect(S({ W, durum: 'KAYIT', seri: tamPencere }, win, onceki, olusan)).toEqual(tamPencere);
    expect(S({ W, durum: 'KILITLI', seri: [] }, win, [...onceki, ...pencere], olusan)).toEqual([]);
    expect(S({ W, durum: 'PENCERE', seri: [N(0, 1)] }, win, [...onceki, ...pencere], olusan)).toEqual([N(0, 1)]);
    expect([A.buPencereGorunur(null), A.buPencereGorunur('PENCERE'), ...['KAYIT', 'CAGRI', 'KILITLI', 'SECILMEDI', 'VOID', '·bilinmeyen·'].map(A.buPencereGorunur)])
      .toEqual([true, true, false, false, false, false, false, false]);
  });

  it('X200 (KARAR 155) çip: kart açıkken dokunuş sıradakini yazar · grafik değişmez · sıradaki kart seçilide · çağrıda seçim kalır', () => {
    const [B, E, Sl] = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'];
    const C = A.cipHali;
    const secim = A.cipDokunusu(E);
    expect(secim).toBe(E);
    expect([A.grafikSembolu(B, secim, B), A.acmaSembolu(secim, B), A.acmaSembolu(null, B), A.grafikSembolu(null, secim, B), A.grafikSembolu(null, null, B)]).toEqual([B, E, B, E, B]);
    expect([C(B, B, E, B), C(E, B, E, B), C(Sl, B, E, B)]).toEqual(['secili', 'siradaki', 'bos']);
    expect([C(B, B, B, B), C(E, B, B, B), C(Sl, B, B, B)]).toEqual(['secili', 'bos', 'bos']);
    expect([C(E, null, E, B), C(B, null, E, B), C(B, null, null, B), C(E, null, null, B)]).toEqual(['secili', 'bos', 'secili', 'bos']);
    expect([B, E, Sl].some(x => C(x, B, null, B) === 'siradaki')).toBe(false);
    expect([A.acmaSembolu(E, B), C(E, B, E, B)]).toEqual([E, 'siradaki']); // çağrı açılınca seçim değişmez
    expect([EN['sk.train.p18.siradaki'], TR['sk.train.p18.siradaki']]).toEqual(['NEXT', 'SIRADAKİ']);
  });

  it('X211 farkPayi: DELTA · SHARE sabit 0 hane (iOS 0bcd01ce · pilot pcS(dX*100,0))', () => {
    const F = A.farkPayi;
    for (const [dX, en, tr] of [[-0.13, '-13%', '-%13'], [-0.106, '-11%', '-%11'], [0.1049, '+10%', '+%10'], [0.142, '+14%', '+%14'],
      [0.5189, '+52%', '+%52'], [1.0, '+100%', '+%100'], [0.004, '0%', '%0'], [-0.004, '0%', '%0']] as const) {
      expect([dX, F(dX, 'en'), F(dX, 'tr')]).toEqual([dX, en, tr]);
    }
    const ornek: string[] = [];
    for (let x = -1; x <= 1; x += 0.0037) ornek.push(F(x, 'en') + F(x, 'tr'));
    expect(ornek.some(m => m.includes('.') || m.includes(','))).toBe(false);
    expect(A.FARK_HANESI).toBe(0);
  });

  it('X210 seçim kaydı: aynı açık seferde döner · başka sefer / kapalı / SYMS dışı / bozuk dönmez · silme kuralı', () => {
    const SY = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'];
    const kayit = A.secimKaydi('sf-1', 'ETHUSDT');
    const KS = A.kayitliSecim;
    const KSil = A.secimKaydiSilinir;
    expect([KS(kayit, 'sf-1', true, SY), KS(null, 'sf-1', true, SY), KS(kayit, 'sf-2', true, SY), KS(kayit, 'sf-1', false, SY), KS(kayit, 'sf-1', true, ['BTCUSDT', 'SOLUSDT']), KS(kayit, 'sf-1', true, [])])
      .toEqual(['ETHUSDT', null, null, null, null, null]);
    expect([KS('bozuk', 'sf-1', true, SY), KS('sf-1|', 'sf-1', true, SY), KS('|ETHUSDT', '', true, SY)]).toEqual([null, null, null]);
    expect(KS(A.secimKaydi('a|b', 'SOLUSDT'), 'a|b', true, SY)).toBe('SOLUSDT');
    expect([KSil(kayit, 'sf-1', false), KSil(kayit, 'sf-1', true), KSil(kayit, 'sf-2', false), KSil(kayit, 'sf-2', true), KSil(null, 'sf-1', false), KSil('bozuk', 'sf-1', true)])
      .toEqual([true, false, false, false, false, true]);
    expect(A.SECIM_ANAHTARI).toBe('SKKalipAkis.siradakiSecim');
  });

  olcumlu(iosVar, 'iOS X195')('X210/X211 kuralları iOS kaynağında (anahtar · ayraç · hane)', () => {
    const P = git(X195, 'CryptoHighway/SK/Train/SKP18Parcalari.swift')!;
    expect(P).toContain('static let farkHanesi = 0');
    expect(P).toContain('static let secimAnahtari = "SKKalipAkis.siradakiSecim"');
    expect(P).toContain('static func secimKaydi(seferId: String, sembol: String) -> String { seferId + "|" + sembol }');
    expect(P).toContain('guard let i = kayit.lastIndex(of: "|") else { return nil }');
  });

  it('X206 tf: %% kaçışı % olur (iOS String(format:)), tutucu yine dolar', () => {
    expect(A.bantSozu(0.3, 0.1, 'en')).toBe('Bands: flat < 0.3 units · no push < 10%');
    expect(fs.readFileSync(path.join(D, 'kalip/akis/sunum.ts'), 'utf8')).not.toContain("split('%%')");
  });

  it('şerit geometrisi: delikte ve pencere başında yeni parça, dakika atlamasında kırık; bant ve sıfır çizgisi', () => {
    const N = (m: number, v: number | null) => ({ dakikaMs: W + m * 60_000, birikimli: v });
    const g = seritGeometrisi({ noktalar: [N(0, 1), N(1, 2), N(2, null), N(3, 4), N(5, 5), N(15, 0), N(16, 1)], bant: { alt: -3, ust: 3 }, eksen: null, winMs: win, w: 300, h: 64 });
    expect(g.parca).toBe(4); // [0,1] · [3] · [5] (dakika atlaması) · [15,16] (pencere başı)
    expect(g.yol.split('M').length - 1).toBe(4);
    expect(g.sifirY).toBe(32);
    expect(g.bant!.boy).toBeGreaterThan(0);
    expect(seritGeometrisi({ noktalar: [], bant: null, eksen: null, winMs: win, w: 300, h: 64 }).yol).toBe('');
    // Pencere sınırını geçen ARDIŞIK iki dakika (60 sn): yine ayrı parça (nöbetin ardışık pencereleri bağlanmaz).
    expect(seritGeometrisi({ noktalar: [N(14, 1), N(15, 2)], bant: null, eksen: null, winMs: win, w: 300, h: 64 }).parca).toBe(2);
    expect(seritGeometrisi({ noktalar: [N(13, 1), N(14, 2)], bant: null, eksen: null, winMs: win, w: 300, h: 64 }).parca).toBe(1);
  });
});

// ── T2 · sunum (iOS t9 fikstürü) ──────────────────────────────────────────

type Ad = { ad: string; yanit: unknown };
const t9 = () => JSON.parse(git(X195, 'tools/numbers/sk_p18_t9_fikstur.json')!) as Record<string, Ad[]>;
const vaka = (k: string, ad: string) => t9()[k].find(x => x.ad === ad)!.yanit;

describe('T2 sunum = iOS sk_p18_t9_probe fikstürü', () => {
  olcumlu(iosVar, 'iOS X195')('okuyucular t9 vakalarını çözer; X224 BOUGHT / SOLD kısa adet çifti EN + TR; ölçü satırları', () => {
    for (const ad of ['bos', 'cagri', 'kayit', 'pencere']) expect([ad, gorunurOku(vaka('gorunurDurum', ad)) !== null]).toEqual([ad, true]);
    for (const ad of ['ara', 'bitti']) expect([ad, karneOku(vaka('karne', ad)) !== null]).toEqual([ad, true]);
    expect([izlemeOku(vaka('izleme', 'dolu'))?.length, izlemeOku(vaka('izleme', 'bos'))?.length]).toEqual([2, 0]);
    // X223 · X224 ayna (iOS t9 probe): pencere dolu birebir · null → null.
    const iz = izlemeOku(vaka('izleme', 'dolu'))!;
    expect(iz[0].pencere).toEqual({ W: 1762470000000, dX: 0.1464, pX: 0.16, alinan: 25.61, satilan: 19.07, hacim: 44.68 });
    expect(iz[1].pencere).toBeNull();
    const g = gorunurOku(vaka('gorunurDurum', 'cagri'))!;
    const en = A.olcuSatirlari(g.son!.ol, 'en');
    // X224 (KARAR 158 a): kilit kartı da kısa adet çifti — 100–999 0 hane, aşağı yuvarlama (iOS `412.80 / 310.10` → `412 / 310`).
    expect(en.alinanSatilan).toBe('812 / 331');
    expect(A.olcuSatirlari(g.son!.ol, 'tr').alinanSatilan).toBe('812 / 331');
    expect(A.olcuSatirlari({ ...g.son!.ol, alinan: 520.4, satilan: 351.3 }, 'en').alinanSatilan).toBe('520 / 351');
    expect(A.olcuSatirlari({ ...g.son!.ol, alinan: 412.8, satilan: 310.1 }, 'en').alinanSatilan).toBe('412 / 310');
    expect(en.fark).toBe('+42%');
    expect(A.olcuSatirlari({ ...g.son!.ol, dX: -0.194 }, 'tr').fark).toBe('-%19');
    expect(en.atr).toBe('$412.75');
    expect(A.olcuSatirlari({ ...g.son!.ol, pX: 0.61 }, 'en').fiyat).toBe('+0.61');
    expect(A.olcuSatirlari({ ...g.son!.ol, pX: -0.5 }, 'en').fiyat).toBe('-0.50');
    expect(g.kartlar.map(k => A.defterSozu(k).rol)).toEqual(['kazanc', 'soluk', 'soluk']);
    expect(A.defterSozu(g.kartlar[2]).metin).toBe(EN['sk.train.durum.void']);
    expect(A.defterSozu({ ...g.kartlar[2], voidNeden: 'offline' }).metin).toBe(EN['sk.train.p12.void']);
  });
  olcumlu(iosVar, 'iOS X195')('piyasa sayımı + PAY (kesik ayrı, bilinmeyen sayılmaz) · gövdeler', () => {
    const o = onizlemeOku(vaka('onizleme', 'dolu'))!;
    const s = A.piyasaSayimi(o.piyasa)!;
    expect([s.kesik, s.tam, s.okuma.D]).toEqual([1, 2, 1]);
    expect(A.piyasaSayimi(onizlemeOku(vaka('onizleme', 'bos'))!.piyasa)).toBeNull();
    expect([A.payMetni(0.5, 'en'), A.payMetni(0.5, 'tr'), A.payMetni(null, 'en'), A.payMetni(1.2, 'en')]).toEqual(['50%', '%50', '—', '—']);
    expect(A.kartGovdesi('BTCUSDT')).toEqual({ islem: 'kart', sym: 'BTCUSDT' });
    expect([A.kartGovdesi('btcusdt'), A.kartGovdesi('B'), A.kartGovdesi('BTC-USDT')]).toEqual([null, null, null]);
    expect(A.OKUMALAR.map(A.secGovdesi)).toEqual(['H', 'A', 'D', 'B'].map(okuma => ({ islem: 'sec', okuma })));
    expect(A.secGovdesi('·yeni·')).toBeNull();
    expect(kararOku(A.kartGovdesi('BTCUSDT'))).not.toBeNull();
    expect(kararOku(A.secGovdesi('H'))).not.toBeNull();
    expect(A.OKUMALAR.map(A.okumaAnahtari)).toEqual(['sk.train.p18.okuma.H', 'sk.train.p18.okuma.A', 'sk.train.p18.okuma.D', 'sk.train.p18.okuma.B']);
    expect([A.okumaAdi('·yeni·'), A.kisaSembol('BTCUSDT'), A.kisaSembol('ethusdt')]).toEqual(['—', 'BTC', 'ETH']);
    expect((A as Record<string, unknown>).olusanSozu).toBeUndefined(); // X224: ham birikimli söz kalktı (pilot yazmaz)
    expect(A.bantSozu(0.3, 0.1, 'en')).toBe('Bands: flat < 0.3 units · no push < 10%');
    expect(A.bantSozu(null, 0.1, 'en')).toBeNull();
    dilde('tr');
    expect(A.bantSozu(0.3, 0.1, 'tr')).toBe('Bantlar: yatay < 0,3 birim · itiş yok < %10');
    dilde('en');
    expect([A.sayacOrani(30.2, 60), A.sayacOrani(-1, 60), A.sayacOrani(10, 0)]).toEqual([31 / 60, 0, null]);
  });
});

// ── T3 · Server ───────────────────────────────────────────────────────────

const vitrin = () => JSON.parse(git(X195, 'tools/numbers/sk_p18_vitrin_fikstur.json')!) as { T0: number; dersler: { en: unknown; tr: unknown }; seferler: Record<string, unknown> };

describe('T3 Server', () => {
  olcumlu(serverVar && iosVar, 'Server/iOS')('P18 akis denetimli (K3); sabitler = iOS vitrin dersi; kart durumları ve okumalar Server listeleri', () => {
    const d = JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p18.json')!) as { kalip: string; durum: string; sabitler: Record<string, { deger: unknown }> };
    expect([d.kalip, d.durum]).toEqual(['akis', 'denetimli']);
    expect([oynanirMi('akis'), dersOynanirMi({ id: 'P18', kalip: 'akis', sabitler: {} })]).toEqual([false, false]);
    const vd = dersCoz(vitrin().dersler.en)!;
    const deger = (x: Record<string, { deger: unknown } | undefined>) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, v?.deger]));
    expect(deger(vd.sabitler)).toEqual(deger(d.sabitler));
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')!;
    const liste = (ad: string) => new RegExp("=\\s\\[([^\\]]*)\\]").exec(sema.slice(sema.indexOf(`export const ${ad}`)))![1].match(/'(\w+)'/g)!.map(x => x.slice(1, -1));
    expect(liste('AKIS_OKUMALARI')).toEqual([...A.OKUMALAR]);
    for (const k of liste('AKIS_KART_DURUMLARI')) expect([k, A.defterSozu({ durum: k as never, secim: 'H', isabet: null, voidNeden: null }).metin !== '—']).toEqual([k, true]);
  });
});

// ── T4 · görünüm (iOS vitrin fikstürü) ────────────────────────────────────

type Kurulum = { r: ReactTestRenderer.ReactTestRenderer; turAc: HamNesne[]; yeniden: () => number; sefer: Sefer };
const kur = async (hal: string, o: { simdi?: number; okumaHatasi?: TrainHatasi | null; turAc?: (k: HamNesne) => Promise<TrainHatasi | null>; tr?: boolean; onizleme?: unknown; degistir?: (s: Record<string, any>) => void } = {}): Promise<Kurulum> => {
  const v = vitrin();
  const ham = JSON.parse(JSON.stringify(v.seferler[hal]));
  o.degistir?.(ham);
  const sefer = seferCoz(ham)!;
  const ders = dersCoz(o.tr ? v.dersler.tr : v.dersler.en)!;
  const turAc: HamNesne[] = [];
  let yeniden = 0;
  const baglam: KalipBaglami = {
    ders, sefer, tur: sefer.turlar.at(-1) ?? null,
    turAc: async k => { turAc.push(k); return o.turAc ? o.turAc(k) : null; },
    kararVer: async () => null, okumaHatasi: o.okumaHatasi ?? null, yenidenSor: () => { yeniden++; }, etkin: true,
    gorunurDurum: sefer.turlar.at(-1)?.gorunurDurum ?? null, sunucuAcar: false,
    onizleme: (async (coz: (x: unknown) => unknown) => {
      if (o.onizleme === undefined) return new Promise(() => {});
      const x = coz(typeof o.onizleme === 'function' ? (o.onizleme as () => unknown)() : o.onizleme);
      return x === null ? { hata: { tur: 'ulasilamadi' } } : { veri: x };
    }) as unknown as KalipBaglami['onizleme'],
  };
  jest.setSystemTime(o.simdi ?? v.T0 + 300_000);
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipAkis baglam={baglam} />); });
  return { r, turAc, yeniden: () => yeniden, sefer };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const serit = (r: ReactTestRenderer.ReactTestRenderer) => r.root.findByType(P18FarkSeridi).props as { noktalar: Array<{ dakikaMs: number; birikimli: number | null }>; durum: string | null; eksen: [number, number] | null };
const yazilar = (n: ReactTestRenderer.ReactTestInstance): string[] =>
  n.findAll(x => (x.type as unknown) === 'Text').map(x => (x.children as unknown[]).filter(c => typeof c === 'string').join(''));
const satirDegerleri = (r: ReactTestRenderer.ReactTestRenderer) =>
  ['p18-bu-pencere-fiyat', 'p18-bu-pencere-fark', 'p18-bu-pencere-alinan'].map(id => [id, ...yazilar(r.root.find(n => n.props.testID === id && typeof n.type === 'string'))]);
const hucreler = (r: ReactTestRenderer.ReactTestRenderer) => {
  const u = r.root.find(n => n.props.testID === 'p18-uclu' && typeof n.type === 'string');
  const y = yazilar(u);
  return [0, 2, 4].map(i => [y[i], y[i + 1]]);
};
const cipAltlari = (r: ReactTestRenderer.ReactTestRenderer) => Object.fromEntries(['BTC', 'ETH', 'SOL'].map(c => [c, yazilar(r.root.find(n => n.props.testID === `p18-sembol-${c}-alt` && typeof n.type === 'string')).join('')]));
const ilerle = async (ms: number) => { await act(async () => { jest.advanceTimersByTime(ms); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); }); };

describe('T4 görünüm (iOS vitrin fikstürü)', () => {
  beforeEach(async () => { await AsyncStorage.clear(); jest.useFakeTimers(); dilde('en'); mockGrafik.p = []; });
  afterEach(() => jest.useRealTimers());

  olcumlu(iosVar, 'iOS X195')('PENCERE (X195): şerit nöbetten dolu ve pencereye süzülü, DOLUYOR; «This window» görünür; kart açılmaz', async () => {
    const v = vitrin();
    const { r, turAc } = await kur('pencere');
    const s = serit(r);
    expect(s.noktalar.length).toBeGreaterThan(0);
    expect(s.noktalar.every(n => n.dakikaMs >= v.T0 && n.dakikaMs < v.T0 + 900_000)).toBe(true);
    expect(s.durum).toBe(EN['sk.train.p18.doluyor']);
    expect(s.eksen).toEqual([v.T0, v.T0 + 840_000]);
    expect(say(r, 'p18-bu-pencere')).toBe(1);
    // X224 (KARAR 158 d): «This window» pilot sırasıyla üç satır — FİYAT · BİRİM · FARK · PAY · ALINAN / SATILAN (iOS kare `-0,64 · -%2 · 37,23 / 39,07`).
    expect(satirDegerleri(r)).toEqual([['p18-bu-pencere-fiyat', EN['sk.train.p18.olcu.fiyat'], '-0.64'], ['p18-bu-pencere-fark', EN['sk.train.p18.olcu.fark'], '-2%'], ['p18-bu-pencere-alinan', EN['sk.train.p18.olcu.alinanSatilan'], '37.23 / 39.07']]);
    expect(metin(r)).not.toContain('-26.91');
    const sira = r.root.find(n => n.props.testID === 'p18-bu-pencere' && typeof n.type === 'string')
      .findAll(n => typeof n.type === 'string' && String(n.props.testID ?? '').startsWith('p18-bu-pencere-')).map(n => n.props.testID);
    expect(sira).toEqual(['p18-bu-pencere-fiyat', 'p18-bu-pencere-fark', 'p18-bu-pencere-alinan']); // pilot sırası
    // X224 (KARAR 158 b): üç hücre RANGE UNIT · PRICE (tik yok → «—») · WINDOW VOL.
    expect(hucreler(r)).toEqual([[EN['sk.train.p16.aralikBirim'], '$177.31'], [EN['sk.train.p15.fiyat'], '—'], [EN['sk.train.p18.pencereHacmi'], '76.30']]);
    // X224 (KARAR 158 c): çip 2. satırı her coinin dX'i 0 hane (iOS kare `-%2 · +%14 · -%3`).
    expect(cipAltlari(r)).toEqual({ BTC: '-2%', ETH: '+14%', SOL: '-3%' });
    expect(say(r, 'p18-kart-PENCERE')).toBe(1);
    expect((mockGrafik.p.at(-1) as { sembol: string; aralik: string }).sembol).toBe('BTC');
    expect(turAc).toEqual([]);
    await act(async () => { r.unmount(); });
  });

  olcumlu(iosVar, 'iOS X195')('KAYIT: deneme n / tavan, kartın kendi serisi, «This window» gizli · ÇAĞRI: dört tuş → gövde; WINDOW_CLOSED tek satır', async () => {
    let k = await kur('kayit');
    expect([say(k.r, 'p18-deneme'), say(k.r, 'p18-bu-pencere')]).toEqual([1, 0]);
    expect(serit(k.r).noktalar).toHaveLength(15);
    await act(async () => { k.r.unmount(); });
    k = await kur('cagri', { turAc: async () => ({ tur: 'pencereKapali' }) });
    expect(['H', 'A', 'D', 'B'].map(o => say(k.r, `p18-tus-${o}`))).toEqual([1, 1, 1, 1]);
    expect(say(k.r, 'p18-bant')).toBe(1);
    const tus = k.r.root.findAll(n => n.props.testID === 'p18-tus-D' && n.props.basildi !== undefined)[0];
    await act(async () => { tus.props.basildi(); await Promise.resolve(); });
    expect(k.turAc).toEqual([{ islem: 'sec', okuma: 'D' }]);
    expect([say(k.r, 'p18-pencere-kapali'), say(k.r, 'p18-tus-H')]).toEqual([1, 0]);
    await act(async () => { k.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS X195')('kilitli: kendiliğinden kart (sessiz istek gövdesi, tek) · son kart X196 · defter · VOID dipnotu', async () => {
    const v = vitrin();
    const k = await kur('kilitli', { simdi: v.T0 + 60_000 });
    expect(k.turAc).toEqual([{ islem: 'kart', sym: 'BTCUSDT' }]);
    await ilerle(10_000);
    expect(k.turAc).toHaveLength(1); // kabul: aynı pencere yeniden denenmez
    expect(metin(k.r)).toContain('520 / 351'); // X224: kilit kartı kısa adet çifti (X196 «iki taraf aynı hane» korunur)
    expect(say(k.r, 'p18-son')).toBe(1);
    expect(say(k.r, 'p18-defter')).toBe(1);
    expect(say(k.r, 'p18-void-dipnot')).toBeGreaterThan(0);
    await act(async () => { k.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS X195')('X194: geçici sonuç 2 · 4 · 8 sn geri çekilir, en çok 4 deneme; 409 KART_ACIK yinelenmez (tek soluk satır)', async () => {
    const v = vitrin();
    let k = await kur('kilitli', { simdi: v.T0 + 60_000, turAc: async () => ({ tur: 'ulasilamadi' }) });
    expect(k.turAc).toHaveLength(1);
    await ilerle(1_900); expect(k.turAc).toHaveLength(1);
    await ilerle(200); expect(k.turAc).toHaveLength(2);
    await ilerle(4_000); expect(k.turAc).toHaveLength(3);
    await ilerle(8_000); expect(k.turAc).toHaveLength(4);
    await ilerle(60_000); expect(k.turAc).toHaveLength(4);
    expect(say(k.r, 'p18-acma-hatasi')).toBe(1);
    await act(async () => { k.r.unmount(); });
    k = await kur('kilitli', { simdi: v.T0 + 60_000, turAc: async () => ({ tur: 'kartAcik' }) });
    await ilerle(30_000);
    expect(k.turAc).toHaveLength(1);
    expect(metin(k.r)).toContain(EN['sk.train.hata.KART_ACIK']);
    await act(async () => { k.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS X195')('X200: kart açıkken ETH dokunuşu NEXT rozeti, grafik kartta; çağrıda seçim kalır; sonraki kart ETH açılır', async () => {
    const v = vitrin();
    const cip = (r: ReactTestRenderer.ReactTestRenderer, x: string) => r.root.findAll(n => n.props.testID === `p18-sembol-${x}` && n.props.sec !== undefined)[0];
    let k = await kur('pencere');
    expect(cip(k.r, 'BTC').props.secili).toBe(true);
    await act(async () => { cip(k.r, 'ETH').props.sec(); });
    expect([cip(k.r, 'ETH').props.siradaki, cip(k.r, 'ETH').props.secili, cip(k.r, 'BTC').props.secili]).toEqual(['NEXT', false, true]);
    expect((mockGrafik.p.at(-1) as { sembol: string }).sembol).toBe('BTC');
    expect([say(k.r, 'p18-sembol-ETH-siradaki'), say(k.r, 'p18-sembol-SOL-siradaki')]).toEqual([1, 0]);
    await act(async () => { k.r.unmount(); });
    k = await kur('cagri');
    await act(async () => { cip(k.r, 'SOL').props.sec(); });
    expect(cip(k.r, 'SOL').props.siradaki).toBe('NEXT');
    expect(['H', 'A', 'D', 'B'].map(o => say(k.r, `p18-tus-${o}`))).toEqual([1, 1, 1, 1]);
    await act(async () => { k.r.unmount(); });
    await AsyncStorage.clear(); // önceki dokunuşların X210 kaydı (aynı vitrin seferi) bu senaryoyu etkilemesin
    // Aynı ekran: pencerenin kartı BTC açıldı (kabul); oyuncu ETH'ye dokunur → bu pencere yeniden denenmez, SONRAKİ pencerenin
    // kendiliğinden kartı ETH'de açılır.
    k = await kur('kilitli', { simdi: v.T0 + 60_000 });
    expect(k.turAc).toEqual([{ islem: 'kart', sym: 'BTCUSDT' }]);
    await act(async () => { cip(k.r, 'ETH').props.sec(); });
    expect(k.turAc).toHaveLength(1);
    await ilerle(900_000);
    expect(k.turAc).toEqual([{ islem: 'kart', sym: 'BTCUSDT' }, { islem: 'kart', sym: 'ETHUSDT' }]);
    await act(async () => { k.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS X195')('X210: dokunuş kaydı yazar; yeniden açılışta seçim döner ve ilk kendiliğinden kart oradan açılır; karne kaydı siler', async () => {
    const v = vitrin();
    await AsyncStorage.clear();
    const cip = (r: ReactTestRenderer.ReactTestRenderer, x: string) => r.root.findAll(n => n.props.testID === `p18-sembol-${x}` && n.props.sec !== undefined)[0];
    let k = await kur('pencere');
    const seferId = k.sefer.id;
    await act(async () => { cip(k.r, 'SOL').props.sec(); await Promise.resolve(); });
    expect(await AsyncStorage.getItem(A.SECIM_ANAHTARI)).toBe(`${seferId}|SOLUSDT`);
    await act(async () => { k.r.unmount(); });
    // Yeniden açılış (kart yok, yeni pencere): ilk kendiliğinden kart kayıtlı SOL'de açılır, çip SOL seçili.
    k = await kur('kilitli', { simdi: v.T0 + 60_000 });
    expect(k.turAc).toEqual([{ islem: 'kart', sym: 'SOLUSDT' }]);
    expect(cip(k.r, 'SOL').props.secili).toBe(true);
    await act(async () => { k.r.unmount(); });
    // Başka seferin kaydı taşınmaz.
    await AsyncStorage.setItem(A.SECIM_ANAHTARI, 'baska-sefer|ETHUSDT');
    k = await kur('kilitli', { simdi: v.T0 + 60_000 });
    expect(k.turAc).toEqual([{ islem: 'kart', sym: 'BTCUSDT' }]);
    await act(async () => { k.r.unmount(); });
    // Sefer bitince karne kaydı siler; sürerken silmez.
    await AsyncStorage.setItem(A.SECIM_ANAHTARI, `${seferId}|ETHUSDT`);
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P18Karnesi karne={{}} seferAcik seferId={seferId} />); });
    expect(await AsyncStorage.getItem(A.SECIM_ANAHTARI)).toBe(`${seferId}|ETHUSDT`);
    await act(async () => { r.unmount(); });
    await act(async () => { r = ReactTestRenderer.create(<P18Karnesi karne={{}} seferAcik={false} seferId={seferId} />); await Promise.resolve(); });
    expect(await AsyncStorage.getItem(A.SECIM_ANAHTARI)).toBeNull();
    await act(async () => { r.unmount(); });
  });

  olcumlu(iosVar, 'iOS X195')('ÇEVRİMDIŞI: okuma hatasında ders sözü, kart açılmaz · TR ölçü satırı', async () => {
    const v = vitrin();
    let k = await kur('cevrimdisi', { okumaHatasi: { tur: 'ulasilamadi' } });
    expect([say(k.r, 'p18-cevrimdisi'), k.turAc.length]).toEqual([1, 0]);
    await act(async () => { k.r.unmount(); });
    k = await kur('kilitli', { simdi: v.T0 + 60_000, okumaHatasi: { tur: 'ulasilamadi' } });
    expect([say(k.r, 'p18-cevrimdisi'), k.turAc.length]).toEqual([1, 0]); // etkin kart yokken de okuma düşmüşse açılmaz
    await act(async () => { k.r.unmount(); });
    // Etkin kart başka sembolde: grafik ve şerit kartın sembolünde (ETH), seçili sembolde değil.
    k = await kur('pencere', { degistir: s => { s.turlar.at(-1).gorunurDurum.etkinKart.sym = 'ETHUSDT'; } });
    expect((mockGrafik.p.at(-1) as { sembol: string }).sembol).toBe('ETH');
    await act(async () => { k.r.unmount(); });
    // Son kart etkin kartla aynı penceredeyse ikinci kez çizilmez.
    k = await kur('cagri', { degistir: s => { const g = s.turlar.at(-1).gorunurDurum; g.son.W = g.etkinKart.W; } });
    expect(say(k.r, 'p18-son')).toBe(0);
    await act(async () => { k.r.unmount(); });
    dilde('tr');
    k = await kur('kilitli', { simdi: v.T0 + 60_000, tr: true, turAc: async () => ({ tur: 'kartAcik' }) });
    expect(metin(k.r)).toContain('520 / 351'); // X224 kısa adet çifti (TR 100–999 harfsiz)
    expect(metin(k.r)).toContain(TR['sk.train.p18.olcu.alinanSatilan']);
    await act(async () => { k.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS X195')('piyasa tablosu: sayım + PAY; okunamazsa «—»', async () => {
    const k = await kur('pencere', { onizleme: vaka('onizleme', 'dolu') });
    expect(metin(k.r)).toContain('50%');
    expect(k.r.root.findAll(n => n.props.testID === 'p18-piyasa-sayac' && n.props.metin !== undefined)[0].props.metin).toBe('2 WINDOWS · 3 COINS');
    expect(say(k.r, 'p18-piyasa-kesik')).toBe(1);
    await act(async () => { k.r.unmount(); });
    // Kesiksiz cevapta KESİK satırı yok; sonraki okuma bozuksa eski sayım gösterilmez («—»).
    const temiz = vaka('onizleme', 'dolu') as { piyasa: Array<Record<string, unknown>> };
    let cagri = 0;
    const s = await kur('pencere', { onizleme: () => (cagri++ === 0 ? { ...temiz, piyasa: temiz.piyasa.filter(x => x.kesik !== true) } : { bozuk: true }) });
    expect(say(s.r, 'p18-piyasa-kesik')).toBe(0);
    expect(s.r.root.findAll(x => x.props.testID === 'p18-piyasa-sayac' && x.props.metin !== undefined)[0].props.metin).toBe('2 WINDOWS · 3 COINS');
    await ilerle(20 * 60_000);
    expect(s.r.root.findAll(x => x.props.testID === 'p18-piyasa-sayac' && x.props.metin !== undefined)[0].props.metin).toBe('—');
    await act(async () => { s.r.unmount(); });
    const b = await kur('pencere', { onizleme: { bozuk: true } });
    expect(b.r.root.findAll(n => n.props.testID === 'p18-piyasa-sayac' && n.props.metin !== undefined)[0].props.metin).toBe('—');
    await act(async () => { b.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS X195')('karne: ara (sayılan, VOID nodata dipnotu) · süresi doldu rozeti + süre satırı · bozuk «—»', async () => {
    const v = vitrin();
    const sa = seferCoz(v.seferler['karne-ara'])!;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P18Karnesi karne={(sa.araKarne ?? sa.karne) as HamNesne} seferAcik />); });
    expect(metin(r)).toContain('1 / 2');
    expect(say(r, 'p18-void-nodata')).toBe(1);
    await act(async () => { r.unmount(); });
    const ss = seferCoz(v.seferler['karne-suresi'])!;
    await act(async () => { r = ReactTestRenderer.create(<P18Karnesi karne={(ss.karne ?? ss.araKarne) as HamNesne} seferAcik={false} />); });
    expect(say(r, 'p18-karne-sure')).toBe(1);
    await act(async () => { r.unmount(); });
    await act(async () => { r = ReactTestRenderer.create(<P18Karnesi karne={{ tur: 1 }} seferAcik />); });
    expect(say(r, 'p18-karne-bozuk')).toBe(1);
    await act(async () => { r.unmount(); });
  });
});

// ── T7 · X224 (KARAR 158 · iOS d2cb76cb `sk_p18_akis_probe` D2 vektörleri) ─────────

describe('T7 X224 pencere ölçüsü (KARAR 158)', () => {
  const nb = ' ';
  it('kisaAdet: ≥1e12 T/Tn 2 · ≥1e9 B/Mr 2 · ≥1e6 M/Mn 2 · ≥1e3 K/B 1 · 100–999 0 · <100 2; aşağı; TR harften önce U+00A0', () => {
    const v: Array<[number, string, string]> = [
      [44.68, '44.68', '44,68'], [99.999, '99.99', '99,99'], [412.9, '412', '412'], [999.99, '999', '999'],
      [51_234.56, '51.2K', `51,2${nb}B`], [1_250, '1.2K', `1,2${nb}B`], [999_999, '999.9K', `999,9${nb}B`],
      [3_456_789, '3.45M', `3,45${nb}Mn`], [1.2e9, '1.20B', `1,20${nb}Mr`], [2.5e12, '2.50T', `2,50${nb}Tn`], [0, '0.00', '0,00'],
      // ikilik payı (iOS `+ 1e-9`): 0.29 × 100 = 28.999…, 1.15 × 100 = 114.999… — pay olmadan aşağı yuvarlama bir hane çalar
      [0.29, '0.29', '0,29'], [1.15, '1.15', '1,15'],
    ];
    for (const [n, en, tr] of v) expect([n, kisaAdet(n, 'en'), kisaAdet(n, 'tr')]).toEqual([n, en, tr]);
    expect([kisaAdet(NaN, 'en'), kisaAdet(Infinity, 'tr'), kisaAdetCifti(1, Infinity, 'en')]).toEqual(['—', '—', ['—', '—']]);
    expect(kisaAdet(-51_234.56, 'en')).toBe('-51.2K');
  });
  it('kisaAdetCifti: hane ve harf çiftin BÜYÜĞÜNDEN (aynı roldeki iki sayı aynı hanede)', () => {
    const v: Array<[number, number, string, string]> = [
      [25.61, 19.07, '25.61 / 19.07', '25,61 / 19,07'], [412.9, 99.1, '412 / 99', '412 / 99'],
      [51_234.56, 48_000.12, '51.2K / 48.0K', `51,2${nb}B / 48,0${nb}B`], [1_500, 800, '1.5K / 0.8K', `1,5${nb}B / 0,8${nb}B`],
      [0, 0, '0.00 / 0.00', '0,00 / 0,00'],
    ];
    for (const [a, b, en, tr] of v) expect([a, b, A.alinanSatilan(a, b, 'en'), A.alinanSatilan(a, b, 'tr')]).toEqual([a, b, en, tr]);
  });
  it('pencereGecerli yalnız şimdiki pencere · fiyatBirimi sabit 2 hane · cipAlti (çağrı coini CALL)', () => {
    const W = 1_762_470_000_000;
    expect([A.pencereGecerli(W, W), A.pencereGecerli(W - 900_000, W), A.pencereGecerli(null, W), A.pencereGecerli(W, 0)]).toEqual([true, false, false, false]);
    const p = { W, dX: 0.1, pX: 0.2, alinan: 1, satilan: 2, hacim: 3 };
    expect([A.gecerliPencere({ pencere: p }, W), A.gecerliPencere({ pencere: p }, W + 900_000), A.gecerliPencere({ pencere: null }, W), A.gecerliPencere(null, W)]).toEqual([p, null, null, null]);
    for (const [px, en, tr] of [[0.16, '+0.16', '+0,16'], [-0.5, '-0.50', '-0,50'], [0, '0.00', '0,00'], [null, '—', '—']] as const)
      expect([px, A.fiyatBirimi(px, 'en'), A.fiyatBirimi(px, 'tr')]).toEqual([px, en, tr]);
    expect(A.cipAlti('BTCUSDT', 'BTCUSDT', 0.15)).toEqual({ tur: 'cagri' });
    expect(A.cipAlti('ETHUSDT', 'BTCUSDT', 0.21)).toEqual({ tur: 'fark', dX: 0.21 });
    expect(A.cipAlti('SOLUSDT', null, null)).toEqual({ tur: 'yok' });
    expect([A.cipAltSozu({ tur: 'cagri' }, 'en'), A.cipAltSozu({ tur: 'fark', dX: 0.106 }, 'en'), A.cipAltSozu({ tur: 'fark', dX: 0.106 }, 'tr'), A.cipAltSozu({ tur: 'yok' }, 'en')])
      .toEqual(['CALL', '+11%', '+%11', '—']);
    expect([EN['sk.train.p18.cagri.kisa'], TR['sk.train.p18.cagri.kisa'], EN['sk.train.p18.pencereHacmi'], TR['sk.train.p18.pencereHacmi']]).toEqual(['CALL', 'ÇAĞRI', 'WINDOW VOL.', 'PENCERE HACMİ']);
  });
  it('üç hücre: RANGE UNIT canlı fiyatın hanesiyle · PRICE canlı · WINDOW VOL. kısa adet; değer yoksa null', () => {
    expect(A.uclu(177.3143, 68_233.27, 76.306, 'en').map(k => [k.deger, k.rol])).toEqual([['$177.31', 'veri'], ['$68,233.27', 'metin'], ['76.30', 'veri']]);
    expect(A.uclu(177.3143, 68_233.27, 76.306, 'tr').map(k => k.deger)).toEqual(['$177,31', '$68.233,27', '76,30']);
    expect(A.uclu(null, null, null, 'en').map(k => k.deger)).toEqual([null, null, null]);
    expect(A.uclu(1.92, null, 40_628.861, 'en').map(k => k.deger)[2]).toBe('40.6K');
  });

  describe('görünüm', () => {
    beforeEach(async () => { await AsyncStorage.clear(); jest.useFakeTimers(); dilde('en'); mockGrafik.p = []; });
    afterEach(() => jest.useRealTimers());

    olcumlu(iosVar, 'iOS X224')('eski pencerenin ölçüsü (pencere.W ≠ şimdiki W) → çip, hücre ve üç satır «—»', async () => {
      const v = vitrin();
      const { r } = await kur('pencere', { degistir: s => { for (const x of s.p18Izleme) if (x.pencere) x.pencere.W = v.T0 - 900_000; } });
      expect(satirDegerleri(r).map(x => x[2])).toEqual(['—', '—', '—']);
      expect(hucreler(r)[2]).toEqual([EN['sk.train.p18.pencereHacmi'], '—']);
      expect(cipAltlari(r)).toEqual({ BTC: '—', ETH: '—', SOL: '—' });
      expect(hucreler(r)[0][1]).toBe('$177.31'); // ATR sunucunun, pencereye bağlı değil
      await act(async () => { r.unmount(); });
    });
    olcumlu(iosVar, 'iOS X224')('çağrı açık coinde çip 2. satırı CALL; öteki coinler kendi dX\'i; «This window» gizli', async () => {
      const { r } = await kur('cagri');
      expect(cipAltlari(r)).toEqual({ BTC: EN['sk.train.p18.cagri.kisa'], ETH: '+14%', SOL: '-3%' });
      expect(say(r, 'p18-bu-pencere')).toBe(0);
      await act(async () => { r.unmount(); });
    });
    olcumlu(iosVar, 'iOS X224')('TR: üç satır ve hücreler TR biçimiyle (iOS kare `-0,64 · -%2 · 37,23 / 39,07` · `76,30`)', async () => {
      dilde('tr');
      const { r } = await kur('pencere', { tr: true });
      expect(satirDegerleri(r).map(x => x[2])).toEqual(['-0,64', '-%2', '37,23 / 39,07']);
      expect(hucreler(r).map(x => x[1])).toEqual(['$177,31', '—', '76,30']);
      expect(cipAltlari(r)).toEqual({ BTC: '-%2', ETH: '+%14', SOL: '-%3' });
      await act(async () => { r.unmount(); });
    });
    olcumlu(iosVar, 'iOS X224')('PRICE canlı tik (fiyatDeposu LIVE) 0,25 sn sonra yazılır; ATR o fiyatın hanesiyle', async () => {
      const { r } = await kur('pencere');
      await act(async () => { fiyatDeposu.baglantiDegisti(true); fiyatDeposu.fiyatlariAl({ prices: { BTCUSDT: 68_233.27 } }); jest.advanceTimersByTime(20); });
      await ilerle(FIYAT_TIK_MS);
      expect(hucreler(r)[1]).toEqual([EN['sk.train.p15.fiyat'], '$68,233.27']);
      await act(async () => { r.unmount(); fiyatDeposu.baglantiDegisti(false); });
    });
  });
});

// ── T5 · oynatıcı (X193 · idem · ritim) ───────────────────────────────────

describe('T5 oynatıcı', () => {
  olcumlu(iosVar, 'iOS X195')('X193 kendiliğinden kart sessiz (iOS turAc akisKarti) · idem kapsamı görünür durumdan · 2 sn ritim', () => {
    const oyn = git(X195, 'CryptoHighway/SK/Train/SKDersOynatici.swift')!;
    expect(oyn).toContain(`let akisKarti = ders.kart.kalip == .akis && karar["islem"] == .metin("kart")`);
    expect(oyn).toContain('if !akisKarti { SKTrainRolSunum.cal(SKTrainRolSunum.basisSesi) }');
    expect([A.kartSessizMi('akis', { islem: 'kart' }), A.kartSessizMi('akis', { islem: 'sec' }), A.kartSessizMi('kabul-ret', { islem: 'kart' })]).toEqual([true, false, false]);
    const src = fs.readFileSync(path.join(D, 'DersOynatici.tsx'), 'utf8');
    expect(src).toContain("if (!sessiz) fx.eylem('action', 'light');");
    expect(src).toContain("if (!sessiz) fx.eylem('tradeOpen', 'medium');");
    const v = vitrin();
    const s = seferCoz(v.seferler.pencere)!;
    const ders = dersCoz(v.dersler.en)!;
    expect(idemKapsami(ders, s, { islem: 'kart' })).toBe(`kart:${v.T0}`);
    expect(idemKapsami(ders, s, { islem: 'sec' })).toBe(`sec:${v.T0}`);
    expect(idemKapsami({ kalip: 'bolge' }, s, { islem: 'x' })).toBe('x');
    expect(ritimMs(s, v.T0 + 900_000 + 5_000, false, ders)).toBe(2_000);
    expect(ritimMs(s, v.T0 + 900_000 - 4_000, false, ders)).toBe(4_000);
    expect(ritimMs(s, v.T0 + 900_000 + 31_000, false, ders)).toBe(15_000); // kısa ritim bitti → süren tur ritmi
    expect(ritimMs(s, v.T0 + 900_000 + 5_000, false, { ...ders, kalip: 'bolge' })).toBe(15_000);
  });
});

// ── T6 · doktrin + kayıt ──────────────────────────────────────────────────

describe('T6 doktrin + kayıt', () => {
  it('P18 dosyalarında istek yolu, yüzde çarpanı, literal renk, toUpperCase yok; grafik tek ve taban sembol', () => {
    for (const f of ['kalip/KalipAkis.tsx', 'kalip/akis/sunum.ts', 'kalip/akis/P18Parcalar.tsx']) {
      const src = fs.readFileSync(path.join(D, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|toUpperCase|#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(src)]).toEqual([f, false]);
    }
    const k = fs.readFileSync(path.join(D, 'kalip/KalipAkis.tsx'), 'utf8');
    expect((k.match(/<TrainGrafigi /g) ?? []).length).toBe(1);
    expect(k).toContain('<TrainGrafigi sembol={A.kisaSembol(grafikSembolu)}');
  });
  it('P18 dosyalarının her anahtarı EN + TR katalogda', () => {
    const anahtarlar = new Set<string>();
    for (const f of ['kalip/KalipAkis.tsx', 'kalip/akis/sunum.ts', 'kalip/akis/P18Parcalar.tsx']) {
      for (const m of fs.readFileSync(path.join(D, f), 'utf8').matchAll(/'(sk\.train\.[A-Za-z0-9_.]+|sk\.rozet\.[A-Za-z]+)'/g)) if (!m[1].endsWith('.')) anahtarlar.add(m[1]);
    }
    for (const o of A.OKUMALAR) anahtarlar.add(`sk.train.p18.okuma.${o}`);
    expect(anahtarlar.size).toBeGreaterThan(45);
    for (const x of anahtarlar) expect([x, x in EN, x in TR]).toEqual([x, true, true]);
  });
  it('akis kayıtlı (K3: oynanır değil); KALIP_KARNELERI.P18 bağlı', () => {
    expect(KALIP_KAYDI.akis).toBe(KalipAkis);
    expect(KALIP_KAYDI.akis).not.toBe(KalipIskeleti);
    expect(KALIP_KARNELERI.P18).not.toBeNull();
  });
});
