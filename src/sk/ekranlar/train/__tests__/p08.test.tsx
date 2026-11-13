/**
 * R-7 · P08 `tasfiye` (TRAIN-ESLIK dalga 1) — iOS `SKKalipTasfiye` + `SKP08Parcalari` + `SKP08Karnesi` ikizine ve Server'a çivili.
 *   T1 saf katman = iOS probe'u `sk_p08_pozisyon_probe.swift` D1–D13, iOS'un KENDİ fikstürü `sk_p08_pozisyon_fikstur.json` üzerinde
 *      (RN okuyucularından geçerek). Probe tablo değil Swift iddiası yazar: burada elle aktarıldı; probe D1–D13 bloğu, iOS P08-SAF,
 *      P08-IKINCI-KATMAN, model bloğu ve `SKTasfiyeKurulumu` sha ile çivili (iOS bir vakayı ya da kuralı değiştirirse 🔴, yeniden aktar).
 *   T2 kare 5 + karne = iOS nöbeti `sk_p08_karne_guard.py`nin KENDİ kâhini (`kahin` · `TR_ELLE`, `python3 -I`) iOS karne fikstürünün
 *      10 gerçek kapanışı (Server S-P08 uçtan uca, USDⓈ-M mark mumları) üzerinde EN + TR · iflas zinciri · eksik alan · bilinmeyen kapanış.
 *   T3 Server: P08 `tasfiye` yayında; sabitler → kurulum; açılış gövdesi = `P08IstemciAcisSemasi`, karar gövdeleri =
 *      `P08IstemciKararSemasi`; 409 nedenleri Server `PIYASA_KAPALI_NEDENLERI`; önizleme sorgusu = `TasfiyeOnizlemeSorgusuSemasi`.
 *   T4 görünüm EN + TR: kutu (önizleme 400 ms, hücreler, kapı satırları, OPEN gövdesi, saat başı) · pozisyon canlı / OFFLINE /
 *      tasfiye ediliyor / funding bekliyor · kaydırıcı (RED'de karar yok) · CLOSE · grafik katmanları (perp mark) · şerit · karne bölümleri.
 *   T5 doktrin: P08 dosyalarında istek yolu, `* 100` / `/ 100`, literal renk, `toUpperCase` yok.
 *   T6 kayıt satırları: `tasfiye` kayıtlı ve oynanır; karne bölümü + tur bölümü (son kapanış, dersin FEE'siyle) bağlı.
 */
import React from 'react';
// X218: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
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

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../kalip/tasfiye/sunum';
import { kaydiriciDegeri, kaydiriciOrani, adimla, yatayBaskin } from '../parcalar/SkKaydirici';
import { KalipTasfiye, p08HataMetni, p08HataRolu } from '../kalip/KalipTasfiye';
import { P08Karnesi, P08SonKapanis } from '../kalip/tasfiye/P08Parcalar';
import { KALIP_KAYDI, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi, oynanirMi } from '../bicim';
import { KALIP_KARNELERI, KALIP_TUR_BOLUMLERI } from '../karne/kalipKarnesi';
import { TrainKarne } from '../karne/TrainKarne';
import type { OnizlemeSorgusu, TrainHatasi } from '../servis';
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
const yakin = (a: number | null | undefined, b: number, e = 1e-9) => a !== null && a !== undefined && Math.abs(a - b) <= e;
const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
const TR = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;

type Fikstur = { gorunur: Record<string, unknown>; bozuk: Record<string, unknown>; onizleme: Record<string, unknown> };
const fikstur = (): Fikstur => JSON.parse(git(IOS, 'tools/numbers/sk_p08_pozisyon_fikstur.json')!);
const gr = (k: string) => S.gorunurDurumu(fikstur().gorunur[k]);
const on = (k: string) => S.onizlemeDurumu(fikstur().onizleme[k]);
const acilis = (k: string) => {
  const p = on(k);
  if (!p || p.dal !== 'acilis') throw new Error(`fikstür ${k}: açılış dalı yok`);
  return p as S.AcilisOnizlemesi;
};
const kald = (k: string) => {
  const p = on(k);
  if (!p || p.dal !== 'kaldirac') throw new Error(`fikstür ${k}: kaldıraç dalı yok`);
  return p as S.KaldiracOnizlemesi;
};

// ── T1 · iOS probe D1–D13 ─────────────────────────────────────────────────

describe(`T1 saf katman = iOS sk_p08_pozisyon_probe D1–D13 (iOS fikstürü)`, () => {
  olcumlu(iosVar, 'iOS')(`T1a aktarılan bloklar ref'tekiler (iOS ${IOS.ref}; değişirse yeniden aktar)`, () => {
    const PROBE = git(IOS, 'tools/numbers/sk_p08_pozisyon_probe.swift')!;
    const PARCA = git(IOS, 'CryptoHighway/SK/Train/SKP08Parcalari.swift')!;
    const MODEL = git(IOS, 'CryptoHighway/SK/Train/SKTrainModelleri.swift')!;
    const KALIP = git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipTasfiye.swift')!;
    const KARNE = git(IOS, 'CryptoHighway/SK/Train/SKP08Karnesi.swift')!;
    expect(sha12(PROBE.slice(PROBE.indexOf('// D1 · görünür'), PROBE.indexOf('static func son()')))).toBe('1f6b30d8e133');
    expect(sha12(/\/\/ P08-SAF:BAS\n([\s\S]*?)\/\/ P08-SAF:SON/.exec(PARCA)![1])).toBe('cc80b5db10de');
    expect(sha12(/\/\/ P08-IKINCI-KATMAN:BAS[^\n]*\n([\s\S]*?)\/\/ P08-IKINCI-KATMAN:SON/.exec(PARCA)![1])).toBe('29e75823b8ad');
    const a = MODEL.indexOf('// MARK: - tasfiye (P08)');
    expect(sha12(MODEL.slice(a, MODEL.indexOf('// MARK: - ', a + 10)))).toBe('5ac81b0eff0f');
    expect(sha12(KALIP.slice(KALIP.indexOf('struct SKTasfiyeKurulumu')))).toBe('9e3e41a01db2');
    expect(sha12(/\/\/ P08-SAF:BAS\n([\s\S]*?)\/\/ P08-SAF:SON/.exec(KARNE)![1])).toBe('2c7b70977f98'); // X198 (iOS be8f5cad): döküm rolü `kayipRolu` → RN `tasfiye/sunum.kayipRolu`
  });
  olcumlu(iosVar, 'iOS')('D1 canlı · D2 OFFLINE · D3 short tasfiye / funding / kesik ATR / ATR\'siz bant / yarım canlı · D4 bozuk → null', () => {
    const c = gr('canli')!;
    expect([c.yon, c.kaldirac, c.teminatP1x, c.buyuklukP1x]).toEqual(['long', 50, 10_000, 500_000]);
    expect(yakin(c.tasfiyeFiyati, (64000 * (1 - 1 / 50)) / (1 - 0.004), 1e-6)).toBe(true);
    expect([S.canliMi(c), c.markFiyat, c.sonIslem, c.kzNetP1x, c.ucretP1x]).toEqual([true, 64640, 64641.5, 3995, 1005]);
    expect([c.bant, c.uyari, c.tasfiyeBekliyor, c.atr.deger, c.atr.kesik, c.esikAtr.uyari, c.esikAtr.veri, c.olcekAtr]).toEqual(['veri', false, false, 320.5, false, 1, 3, 6]);
    expect([c.funding.netP1x, c.funding.satirlar.length, c.funding.sonrakiMs]).toEqual([0, 0, 1_762_070_400_000]);
    const o = gr('cevrimdisi')!;
    expect([o.kaldirac, o.giris, S.canliMi(o), o.markFiyat, o.mesafe, o.bant, o.kzNetP1x, o.tasfiyeBekliyor]).toEqual([50, 64000, false, null, null, null, null, null]);
    const t = gr('tasfiye')!;
    expect([t.yon, t.tasfiyeBekliyor, t.bant, t.uyari, t.kzNetP1x]).toEqual(['short', true, 'zarar', true, -10_500]);
    const fu = gr('funding')!;
    expect([fu.funding.satirlar.length, fu.funding.netP1x, fu.funding.satirlar[0].tutarP1x, fu.funding.satirlar[1].kaynak, fu.atr.kesik]).toEqual([2, -125, -50, 'funding:1762070400000', true]);
    const az = gr('atrsiz')!;
    expect([az.bant, S.canliMi(az), az.mesafe?.atr]).toEqual([null, true, null]);
    const yc = gr('yarimCanli')!;
    expect([yc.markFiyat !== null, S.canliMi(yc)]).toEqual([true, false]);
    expect(S.gorunurDurumu(null)).toBeNull();
    const ad = ['yonYok', 'kaldiracKesirli', 'olcekSifir', 'esikYok', 'fundingSatirBozuk', 'fundingAniYok', 'atrYok'];
    expect(Object.keys(fikstur().bozuk).sort()).toEqual([...ad].sort());
    expect(ad.filter(n => S.gorunurDurumu(fikstur().bozuk[n]) !== null)).toEqual([]);
  });
  olcumlu(iosVar, 'iOS')('D5 önizleme dalları', () => {
    const a = acilis('acilis');
    expect([a.secim, a.buyuklukP1x, a.acilisUcretiP1x, a.bakiyeP1x]).toEqual([{ yon: 'long', kaldirac: 25, teminat: 100 }, 250_000, 250, 100_000]);
    expect([a.secenekler.kaldiracMin, a.secenekler.kaldiracMax, a.secenekler.teminatlar, a.varsayilan]).toEqual([1, 50, [50, 100, 250], a.secim]);
    expect([a.canli?.sonIslem, a.canli?.mark, a.mesafe?.atr, a.bakiyeYeter, a.red, a.atr]).toEqual([64210.5, 64205.2, 2.31, true, false, 1000]);
    const ao = acilis('acilisOff');
    expect([ao.canli, ao.tasfiyeFiyati, ao.mesafe, ao.adet, ao.bakiyeYeter]).toEqual([null, null, null, null, null]);
    expect(acilis('acilisBir').tasfiyeFiyati).toBe(0);
    const ks = kald('kisildi');
    expect([ks.istenen, ks.kaldirac, ks.kisildi, ks.red, ks.ekTeminatP1x, ks.mevcut.kaldirac, ks.teminatP1x]).toEqual([1, 4, true, false, 52_500, 25, 62_500]);
    const kr = kald('red');
    expect([kr.red, kr.istenen, kr.mesafe, kr.ekTeminatP1x]).toEqual([true, 50, null, -5_000]);
    const km = kald('markYok');
    expect([km.red, km.canli]).toEqual([null, null]);
    expect(['yanlisKalip', 'bilinmezDal', 'acilisEksik', 'teminatBozuk', 'kaldiracEksik'].filter(n => on(n) !== null)).toEqual([]);
  });
  olcumlu(iosVar, 'iOS')('D6 OPEN kapısı (KARAR 97 sırası) + seçim eşleşmesi', () => {
    const [a, ao, ay, a1, ar] = ['acilis', 'acilisOff', 'acilisYetmez', 'acilisBir', 'acilisRed'].map(acilis);
    expect(S.acilisBeklemesi(null, false)).toBe('onizlemeYok');
    expect([S.acilisBeklemesi(ao, false), S.acilisBeklemesi(ao, true)]).toEqual(['cevrimdisi', 'cevrimdisi']);
    expect([S.acilisBeklemesi(ar, false), S.acilisBeklemesi(ar, true)]).toEqual(['reddedildi', 'reddedildi']);
    expect([S.acilisBeklemesi(a, true), S.acilisBeklemesi(ay, true), S.acilisBeklemesi(ay, false)]).toEqual(['saatOturuyor', 'saatOturuyor', 'yetersiz']);
    expect([S.acilisBeklemesi(a, false), S.acilisBeklemesi(a1, false)]).toEqual([null, null]);
    expect(S.acilisBeklemesi({ ...a, bakiyeYeter: null }, false)).toBe('yetersiz');
    expect([S.eslesir(a, 'long', 25, 100), S.eslesir(a, 'short', 25, 100), S.eslesir(a, 'long', 26, 100), S.eslesir(a, 'long', 25, 250)]).toEqual([true, false, false, false]);
  });
  olcumlu(iosVar, 'iOS')('D7 ara hâller · D8 gösterge · D9 kaydırıcı + teminatlar', () => {
    const [c, t, fu, o] = ['canli', 'tasfiye', 'funding', 'cevrimdisi'].map(k => gr(k)!);
    expect([S.araHal(t, 0), S.araHal(t, 9e12)]).toEqual(['tasfiyeEdiliyor', 'tasfiyeEdiliyor']);
    expect([S.araHal(c, 1_762_070_400_000), S.araHal(c, 1_762_070_399_999)]).toEqual(['fundingBekliyor', null]);
    expect([S.araHal(o, 1_762_070_400_001), S.araHal(fu, 1_762_070_400_001), S.araHal(c, NaN)]).toEqual(['fundingBekliyor', null, null]);
    expect([S.gostergeOrani(null, 6), S.gostergeOrani(40, 6), S.gostergeOrani(0.01, 6), S.gostergeOrani(-1, 6), S.gostergeOrani(3, 0)]).toEqual([0, 1, 0.02, 0.02, 0]);
    expect(yakin(S.gostergeOrani(3, 6), 0.5) && yakin(S.centikOrani(1, 6), 1 / 6) && yakin(S.centikOrani(3, 6), 0.5)).toBe(true);
    expect([S.centikOrani(6, 6), S.centikOrani(0, 6)]).toEqual([null, null]);
    expect([kaydiriciDegeri(0, 1, 50, 1), kaydiriciDegeri(1, 1, 50, 1)]).toEqual([1, 50]);
    expect([25, 26]).toContain(kaydiriciDegeri(0.5, 1, 50, 1));
    expect([kaydiriciDegeri(1.7, 1, 50, 1), kaydiriciDegeri(-0.3, 1, 50, 1), kaydiriciDegeri(0.5, 0, 50, 5)]).toEqual([50, 1, 25]);
    expect([kaydiriciDegeri(1, 0, 10, 4), kaydiriciDegeri(0.9, 0, 10, 4)]).toEqual([8, 8]);
    expect([kaydiriciDegeri(NaN, 1, 50, 1), kaydiriciDegeri(0.5, 50, 1, 1), kaydiriciDegeri(0.5, 1, 50, 0)]).toEqual([null, null, null]);
    expect(yakin(kaydiriciOrani(25, 1, 50), 24 / 49) && kaydiriciOrani(5, 5, 5) === 0).toBe(true);
    expect([adimla(50, 1, 1, 50, 1), adimla(1, -1, 1, 50, 1), adimla(25, 1, 1, 50, 1)]).toEqual([50, 1, 26]);
    expect([yatayBaskin(12, 3), yatayBaskin(-12, 3), yatayBaskin(3, 12), yatayBaskin(2, -40), yatayBaskin(8, 8), yatayBaskin(NaN, 0)]).toEqual([true, true, false, false, false, false]);
    expect(S.teminatlar('250, 50,100')).toEqual([50, 100, 250]);
    expect([S.teminatlar('50,x,100'), S.teminatlar(''), S.teminatlar('50,-1'), S.teminatlar('50,2.5'), S.teminatlar('1e2,50')]).toEqual([null, null, null, null, null]);
  });
  olcumlu(iosVar, 'iOS')('D10 kaldıraç notu + karar kapısı · D11 gövdeler · D12 canlı rozeti · D13 ritimler', () => {
    const [ks, kr, km, rk] = [kald('kisildi'), kald('red'), kald('markYok'), kald('redKisildi')];
    expect(S.kaldiracNotu(rk, 1)).toEqual({ tur: 'reddedildi' });
    expect([S.kaldiracNotu(ks, 1), S.kaldiracNotu(kr, 50), S.kaldiracNotu(km, 1)]).toEqual([{ tur: 'kisildi', kaldirac: 4 }, { tur: 'reddedildi' }, { tur: 'kisildi', kaldirac: 4 }]);
    expect([S.kaldiracNotu(ks, 2), S.kaldiracNotu(null, 1), S.kaldiracNotu(ks, null)]).toEqual([null, null, null]);
    expect([S.kaldiracGonderilir(kr, 50, 25), S.kaldiracGonderilir(null, 25, 25)]).toEqual([false, false]);
    expect([S.kaldiracGonderilir(ks, 1, 25), S.kaldiracGonderilir(km, 1, 25), S.kaldiracGonderilir(null, 40, 25), S.kaldiracGonderilir(kr, 40, 25)]).toEqual([true, true, true, true]);
    expect(S.acilisGovdesi('short', 50, 250)).toEqual({ yon: 'short', kaldirac: 50, teminat: 250 });
    expect(S.kaldiracGovdesi(40)).toEqual({ islem: 'kaldirac', kaldirac: 40 });
    expect(S.kapatGovdesi()).toEqual({ islem: 'kapat' });
    expect([S.canliRozeti(gr('canli')), S.canliRozeti(gr('cevrimdisi')), S.canliRozeti(null)]).toEqual([true, false, null]);
    const p = git(IOS, 'CryptoHighway/SK/Train/SKP08Parcalari.swift')!;
    expect([Number(/kaydiriciOnizlemeSn: Double = ([\d.]+)/.exec(p)![1]), Number(/pozisyonTazelemeSn: Double = ([\d.]+)/.exec(p)![1]), Number(/saatOturmaSn: Double = ([\d.]+)/.exec(p)![1])])
      .toEqual([S.KAYDIRICI_ONIZLEME_SN, S.POZISYON_TAZELEME_SN, S.SAAT_OTURMA_SN]);
    expect(Number(/onizlemeErtelemesi: Duration = \.milliseconds\((\d+)\)/.exec(git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipTasfiye.swift')!)![1])).toBe(S.ONIZLEME_ERTELEMESI_MS);
  });
  olcumlu(iosVar, 'iOS')('biçimler + ⓘ ikinci katman EN+TR (iOS SKP08Sunum kuralları)', () => {
    const k = kurulum();
    const a = acilis('acilis');
    expect([S.yuzde(1.6), S.atrMetni(2.31), S.atrMetni(123.4), S.atrMetni(null), S.cizgiMetni(0), S.cizgiMetni(61889.3), S.ucretMetni(1005), S.ucretMetni(0), S.kaldiracYazisi(25)])
      .toEqual(['1.60%', '2.3 ATR', '123 ATR', '—', EN['sk.train.p08.yok'], '$61,889.30', '-$10.05', '$0.00', '25x']);
    expect(S.ucretEtiketi(k)).toBe('FEE · 0.1%');
    // `atrS` eşiği 100 (10–100 arası tek hane) · SHORT formülü `+` · durum önceliği: akış yokken uyarı söylenmez.
    expect([S.atrMetni(45.62), S.atrMetni(99.94)]).toEqual(['45.6 ATR', '99.9 ATR']);
    expect(S.liqFormulu('short', 64000, 50, 0.004, 65000)!.deger).toBe('$64,000.00 × (1 + 1/50) ÷ (1 + 0.4%) = $65,000.00');
    expect(S.durumSatiri(gr('tasfiye')!, false, null)).toEqual({ metin: EN['sk.train.p08.akisYok'], rol: 'amber' });
    expect(S.durumSatiri(gr('tasfiye')!, true, null)).toEqual({ metin: EN['sk.train.tasfiye.uyari'], rol: 'zarar' });
    // Sonlu yüzdesi olmayan mesafe mesafe değildir → canlı değil (iOS `SKTrainTasfiyeMesafesi`).
    const c = fikstur().gorunur.canli as Record<string, unknown>;
    expect([S.gorunurDurumu({ ...c, mesafe: { yuzde: 'x', atr: 2 } })?.mesafe, S.canliMi(S.gorunurDurumu({ ...c, mesafe: { yuzde: null, atr: 2 } })!)]).toEqual([null, false]);
    expect(S.buyuklukMetni(a, 'BTC')).toMatch(/^\$2,500\.00 · \d\.\d{4} BTC$/);
    const s = S.ikinciKatmanAcilis(a, k);
    expect(s.map(x => x.etiket)).toEqual([EN['sk.train.p08.teminat'], EN['sk.train.p08.buyukluk'], EN['sk.train.p08.liq'], EN['sk.train.p08.tasfiyeye'], EN['sk.train.p08.karne.acilisUcreti'], EN['sk.train.p08.seninki'], 'FEE · 0.1%']);
    expect(s[1].deger).toBe('$2,500.00 · 25x');
    expect(s[5].deger).toMatch(/^\$[\d,]+\.\d{2} × \(1 - 1\/25\) ÷ \(1 - 0\.4%\) = \$[\d,]+\.\d{2}$/);
    expect(s[6].deger).toBe('$2,500.00 × 0.1% = $2.50');
    expect(S.ikinciKatmanAcilis(acilis('acilisOff'), k)).toEqual([]);
    expect(S.ikinciKatmanPozisyon(gr('canli')!, false, k)).toEqual([]);
    expect(S.ikinciKatmanPozisyon(gr('canli')!, true, k).map(x => x.etiket).at(-1)).toBe(EN['sk.train.p08.seninki']);
    dilde('tr');
    expect([S.yuzde(1.6), S.atrMetni(2.31), S.ucretEtiketi(k), S.ucretMetni(1005)]).toEqual(['%1,60', '2,3 ATR', 'ÜCRET · %0,1', '-$10,05']);
    dilde('en');
    // iOS kuralları kaynakta: `atrS` eşiği 100, LIQ formülü sırası (SENİNKİ sonra ücret formülü).
    const p = git(IOS, 'CryptoHighway/SK/Train/SKP08Parcalari.swift')!;
    expect(p).toContain('hane: a.magnitude >= 100 ? 0 : 1');
    expect(p.indexOf('if let g = o.giris, let y = liqFormulu(')).toBeLessThan(p.indexOf('s.append(SKCanliDeger(etiket: ucretEtiketi, deger: ucretFormulu('));
  });
});

// ── T2 · kare 5 + karne = iOS 08 karne nöbetinin kâhini ───────────────────

type Kahin = { baslik: string; sure: string; rozet: [string, string]; ozet: string; satirlar: string[][] };
const karneFiksturu = () => JSON.parse(git(IOS, 'tools/numbers/sk_p08_karne_fikstur.json')!) as {
  sabitler: Record<string, unknown>; tekil: Array<{ ad: string; sonuc: HamNesne; karne: HamNesne; netP1x: number; ucretP1x: number }>; iflasKarne: HamNesne;
};
const kahin = (): { K: Kahin[]; TR: Record<string, Kahin & { karne: string[][] }> } => {
  const src = git(IOS, 'tools/numbers/sk_p08_karne_guard.py')!;
  const blok = src.slice(src.indexOf('def usd('), src.indexOf('\ndef oku('));
  const fx = JSON.stringify(karneFiksturu().tekil.map(t => t.sonuc));
  const r = spawnSync('python3', ['-I', '-c', `import json, math, sys\n${blok}\nS = json.loads(sys.stdin.read())\nprint(json.dumps({"K": [kahin(s) for s in S], "TR": TR_ELLE}))`], { encoding: 'utf8', input: fx });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout);
};
const kanon = (k: S.SonKapanis | null) => k && {
  baslik: k.baslik, sure: k.sure, rozet: [k.rozet, k.rozetRolu], ozet: k.ozet, satirlar: k.satirlar.map(s => [s.etiket, s.ek ? `${s.deger} · ${s.ek}` : s.deger, s.rol, s.ek ?? '']),
};
const karneKanon = (s: S.KarneSatiri[]) => s.map(x => [x.etiket, x.deger, x.rol, x.ek ?? '']);

describe('T2 kare 5 + karne = iOS sk_p08_karne_guard kâhini', () => {
  afterEach(() => dilde('en'));
  olcumlu(iosVar, 'iOS')('10 gerçek kapanış EN (kâhin) · TR elle 2 vaka · iflas EN+TR · eksik · bilinmeyen', () => {
    const f = karneFiksturu();
    const oran = f.sabitler.FEE as number;
    const { K, TR: T } = kahin();
    expect(f.tekil.length).toBeGreaterThanOrEqual(10);
    expect(new Set(f.tekil.map(x => x.sonuc.kapanis))).toEqual(new Set(['tasfiye', 'oyuncu']));
    f.tekil.forEach((v, i) => {
      expect([v.ad, kanon(S.sonKapanis(v.sonuc, oran))]).toEqual([v.ad, K[i]]);
      const bek = [['POSITIONS', '1', 'metin', ''], ...(v.sonuc.seferSonu === 'IFLAS' ? [['Campaign over', '', 'zarar', '']] : [])];
      expect([v.ad, karneKanon(S.p08KarneSatirlari(v.karne))]).toEqual([v.ad, bek]);
    });
    dilde('tr');
    for (const [i, b] of Object.entries(T)) {
      const v = f.tekil[Number(i)];
      const g = kanon(S.sonKapanis(v.sonuc, oran))!;
      expect([v.ad, g.sure, g.rozet, g.ozet, g.satirlar, karneKanon(S.p08KarneSatirlari(v.karne))]).toEqual([v.ad, b.sure, b.rozet, b.ozet, b.satirlar, b.karne]);
    }
    expect(karneKanon(S.p08KarneSatirlari(f.iflasKarne))).toEqual([['POZİSYON', '5', 'metin', ''], ['Sefer bitti', '', 'zarar', '']]);
    dilde('en');
    expect(karneKanon(S.p08KarneSatirlari(f.iflasKarne))).toEqual([['POSITIONS', '5', 'metin', ''], ['Campaign over', '', 'zarar', '']]);
    const e = kanon(S.sonKapanis({ kapanis: 'oyuncu' }, null))!;
    expect({ sure: e.sure, ozet: e.ozet, satirlar: e.satirlar }).toEqual({ sure: '—', ozet: '— — · —', satirlar: [['BREAK-EVEN MOVE', '—', 'metin', ''], ['ATR AT OPEN · —', '—', 'veri', '']] });
    expect(S.sonKapanis({ kapanis: 'x' }, oran)).toBeNull();
  });
});

// ── T3 · Server ───────────────────────────────────────────────────────────

const sunucuDersi = () => JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p08.json')!) as { kalip: string; durum: string; sabitler: DersDetay['sabitler']; metin: Record<'en' | 'tr', { sonucCumleleri: Record<string, string> }> };
const kurulum = () => S.tasfiyeKurulumu(serverVar ? sunucuDersi().sabitler : JSON.parse(git(IOS, 'tools/numbers/sk_p08_karne_fikstur.json')!).sabitler)!;

describe('T3 Server', () => {
  olcumlu(serverVar, 'Server')('P08 tasfiye yayında; sabitler → kurulum (varsayılanlar aralıkta); biri eksik → null', () => {
    const d = sunucuDersi();
    expect([d.kalip, d.durum]).toEqual(['tasfiye', 'yayinda']);
    const k = S.tasfiyeKurulumu(d.sabitler)!;
    expect([k.sembol, k.taban, k.teminatlar.includes(k.teminatVarsayilan), k.kaldiracMin <= k.kaldiracVarsayilan && k.kaldiracVarsayilan <= k.kaldiracMax, k.mmr !== null]).toEqual(['BTCUSDT', 'BTC', true, true, true]);
    const c = { ...d.sabitler } as Record<string, unknown>;
    delete c.KALDIRAC_ADIM;
    expect(S.tasfiyeKurulumu(c as DersDetay['sabitler'])).toBeNull();
    // Varsayılan kaldıraç aralık dışında → kurulum yok (uydurma kırpma yok).
    expect(S.tasfiyeKurulumu({ ...d.sabitler, KALDIRAC_VARSAYILAN: { deger: k.kaldiracMax + 1 } } as unknown as DersDetay['sabitler'])).toBeNull();
  });
  olcumlu(serverVar, 'Server')('gövdeler = P08IstemciAcisSemasi / P08IstemciKararSemasi; önizleme sorgusu; 409 nedenleri', () => {
    const k = git(SERVER, 'src/features/sk-train/kalip/tasfiye.ts')!;
    const acis = /export const P08IstemciAcisSemasi = z([\s\S]*?)\n\n/.exec(k)![1];
    for (const a of Object.keys(S.acilisGovdesi('long', 1, 50))) expect([a, acis.includes(`${a}:`)]).toEqual([a, true]);
    const karar = /export const P08IstemciKararSemasi = z\.discriminatedUnion\('islem', \[([\s\S]*?)\]\)/.exec(k)![1];
    expect(karar).toContain("islem: z.literal('kapat')");
    expect(karar).toContain("islem: z.literal('kaldirac')");
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')!;
    expect(sema).toMatch(/PIYASA_KAPALI_NEDENLERI = \[[^\]]*'SAAT_OTURUYOR'/);
    expect(sema).toMatch(/PIYASA_KAPALI_NEDENLERI = \[[^\]]*'FUNDING_BEKLIYOR'/);
    const sorgu = /export const TasfiyeOnizlemeSorgusuSemasi = z\s*\.object\(\{([\s\S]*?)\}\)/.exec(sema)![1];
    expect([...sorgu.matchAll(/(\w+): z\./g)].map(x => x[1]).sort()).toEqual(['kaldirac', 'teminat', 'yon']);
  });
});

// ── T4 · görünüm ──────────────────────────────────────────────────────────

const SIMDI = 1_762_068_000_000; // funding anından 40 dk önce (fikstür `sonrakiMs` 1_762_070_400_000)
const turOf = (gorunur: unknown, o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'tasfiye', durum: 'ACIK', sembol: 'BTCUSDT', aralik: '1h', acilisMumMs: null, kapanisMumMs: null,
  karar: {}, sonuc: null, netP1x: null, ucretP1x: 0, oyuncuKarari: false, kararAni: null, kapatan: null, sinyalId: null,
  olusturuldu: '2026-11-02T08:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: gorunur as HamNesne, ...o,
});
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P08', durum: 'ACIK', baslangicP1x: 100_000, bakiyeP1x: 100_000, hedefTur: null, bitenTur: 0, acildi: '2026-11-02T08:00:00.000Z', bitti: null,
  turlar: [], karne: null, siradakiTur: null, ...o,
} as Sefer);
const dersOf = (): DersDetay => ({ id: 'P08', kalip: 'tasfiye', sabitler: serverVar ? sunucuDersi().sabitler : {}, sonucCumleleri: {} } as unknown as DersDetay);
const kur = async (o: { tur?: Tur | null; okumaHatasi?: TrainHatasi | null; onizlemeCevabi?: (s: OnizlemeSorgusu) => unknown; turAc?: () => Promise<TrainHatasi | null>; kararVer?: () => Promise<TrainHatasi | null> }) => {
  const turlar: HamNesne[] = [];
  const kararlar: Array<[string, unknown]> = [];
  const sorgular: OnizlemeSorgusu[] = [];
  let yenile = 0;
  const tur = o.tur ?? null;
  const baglam: KalipBaglami = {
    ders: dersOf(), sefer: seferOf({ turlar: tur ? [tur] : [] }), tur,
    turAc: async k => { turlar.push(k); return o.turAc ? o.turAc() : null; },
    kararVer: async (id, k) => { kararlar.push([id, k]); return o.kararVer ? o.kararVer() : null; },
    okumaHatasi: o.okumaHatasi ?? null, yenidenSor: () => { yenile++; }, etkin: true, gorunurDurum: tur?.gorunurDurum ?? null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown, sorgu?: OnizlemeSorgusu) => {
      sorgular.push(sorgu ?? {});
      const v = coz((o.onizlemeCevabi ?? (() => fikstur().onizleme.acilis))(sorgu ?? {}));
      return v === null ? { hata: { tur: 'ulasilamadi' } } : { veri: v };
    }) as unknown as KalipBaglami['onizleme'],
  };
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipTasfiye baglam={baglam} />); });
  return { r, turlar, kararlar, sorgular, yenile: () => yenile };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const yazi = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => {
  const d = r.root.findAll(n => n.props.testID === id && (n.type as unknown) === 'Text')[0];
  const c = d.props.children;
  return Array.isArray(c) ? c.join('') : (c as string);
};
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && (typeof x.props.onPress === 'function' || typeof x.props.onPressIn === 'function'))[0];
  await act(async () => { (n.props.onPressIn ?? n.props.onPress)(); await Promise.resolve(); });
};
const kaydir = async (r: ReactTestRenderer.ReactTestRenderer, id: string, l: number, birak: boolean) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.degisiyor === 'function')[0];
  await act(async () => { n.props.degisiyor(l); if (birak) n.props.birakildi(l); await Promise.resolve(); });
};
const ertele = async (ms: number) => {
  await act(async () => { jest.advanceTimersByTime(ms); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });
};
const sonGrafik = () => mockGrafik.p.at(-1) as { sembol: string; aralik: string; kaynak: { tur: string; canli: number | null }; cizgiler: Array<{ id: string; fiyat: number; stil: string }> };

describe('T4 görünüm', () => {
  beforeEach(() => { jest.useFakeTimers({ now: SIMDI }); dilde('en'); mockGrafik.p = []; });
  afterEach(() => jest.useRealTimers());
  const hazir = iosVar && serverVar;

  olcumlu(hazir, 'iOS/Server')('kutu: 400 ms sonra önizleme · hücreler · ⓘ satırları · OPEN gövdesi; grafik perp mark + LIQ noktalı', async () => {
    const { r, sorgular, turlar } = await kur({ onizlemeCevabi: s => ({ ...(fikstur().onizleme.acilis as object), secim: { yon: s.yon, kaldirac: s.kaldirac, teminat: s.teminat } }) });
    expect(say(r, 'p08-kutu')).toBe(1);
    expect(sorgular).toHaveLength(0);
    await ertele(399);
    expect(sorgular).toHaveLength(0);
    expect(yazi(r, 'p08-kutu-buyukluk')).toBe('—');
    expect(r.root.findAll(n => n.props.testID === 'p08-ac' && n.props.acik !== undefined)[0].props.acik).toBe(false);
    await ertele(1);
    const k = kurulum();
    expect(sorgular).toEqual([{ yon: 'long', kaldirac: k.kaldiracVarsayilan, teminat: k.teminatVarsayilan }]);
    expect(yazi(r, 'p08-kutu-buyukluk')).toMatch(/^\$2,500\.00 · \d\.\d{4} BTC$/);
    expect(yazi(r, 'p08-kutu-liq')).toMatch(/^\$[\d,]+\.\d{2} · \d+\.\d{2}% · 2\.3 ATR$/);
    expect(yazi(r, 'p08-kutu-ucret')).toBe('-$2.50');
    expect(r.root.findAll(n => n.props.testID === 'p08-ac' && n.props.acik !== undefined)[0].props.acik).toBe(true);
    expect(metin(r)).toContain(`OPEN LONG ${k.kaldiracVarsayilan}x`);
    expect(sonGrafik()).toMatchObject({ sembol: 'BTC', aralik: '1h', kaynak: { tur: 'perpMark', canli: null } });
    expect(sonGrafik().cizgiler.map(c => [c.id, c.stil])).toEqual([['train.liq.onizleme', 'noktali']]);
    // Şerit: pozisyon yokken önizlemenin son işlemi SOLUK (canlı gibi basılmaz).
    expect(yazi(r, 'p08-son')).toBe('$64,210.50');
    await bas(r, 'p08-ac');
    expect(turlar).toEqual([{ yon: 'long', kaldirac: k.kaldiracVarsayilan, teminat: k.teminatVarsayilan }]);
    // Seçim değişince eşleşmeyen önizleme «—» (bayat yok) ve yeniden sorulur.
    await bas(r, 'p08-yon-short');
    expect(yazi(r, 'p08-kutu-buyukluk')).toBe('—');
    await ertele(400);
    expect(sorgular.at(-1)).toMatchObject({ yon: 'short' });
    await act(async () => { r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('şerit: pozisyon açılınca eski önizlemenin fiyatı basılmaz (OFFLINE pozisyonda «—»)', async () => {
    const { r } = await kur({ onizlemeCevabi: s => ({ ...(fikstur().onizleme.acilis as object), secim: { yon: s.yon, kaldirac: s.kaldirac, teminat: s.teminat } }) });
    await ertele(400);
    expect(yazi(r, 'p08-son')).toBe('$64,210.50');
    const eski = r.root.findByType(KalipTasfiye).props.baglam as KalipBaglami;
    const t = turOf(fikstur().gorunur.cevrimdisi);
    await act(async () => { r.update(<KalipTasfiye baglam={{ ...eski, tur: t, sefer: seferOf({ turlar: [t] }) }} />); });
    expect(yazi(r, 'p08-son')).toBe('—');
    await act(async () => { r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('kutu kapısı: OFFLINE · RED · yetersiz satırı; saat başı 409 → 5 sn bekleme satırı', async () => {
    for (const [ad, bek] of [['acilisOff', EN['sk.train.p08.cevrimdisi']], ['acilisRed', EN['sk.train.tasfiye.red']], ['acilisYetmez', EN['sk.train.p08.yetersiz']]] as const) {
      const { r } = await kur({ onizlemeCevabi: s => ({ ...(fikstur().onizleme[ad] as object), secim: { yon: s.yon, kaldirac: s.kaldirac, teminat: s.teminat } }) });
      await ertele(400);
      expect([ad, yazi(r, 'p08-sebep')]).toEqual([ad, bek]);
      await act(async () => { r.unmount(); });
    }
    const { r, turlar } = await kur({ onizlemeCevabi: s => ({ ...(fikstur().onizleme.acilis as object), secim: { yon: s.yon, kaldirac: s.kaldirac, teminat: s.teminat } }), turAc: async () => ({ tur: 'saatOturuyor' }) });
    await ertele(400);
    await bas(r, 'p08-ac');
    expect(turlar).toHaveLength(1);
    expect(yazi(r, 'p08-sebep')).toBe(EN['sk.train.tasfiye.saatOturuyor']);
    await ertele(5000);
    expect(say(r, 'p08-sebep')).toBe(0);
    await act(async () => { r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('pozisyon canlı: K/Z · MARK · LIQ · ücret · mesafe + bant · funding sayacı · grafik ENTRY + LIQ · 1 sn tazeleme', async () => {
    const { r, yenile } = await kur({ tur: turOf(fikstur().gorunur.canli) });
    expect(say(r, 'p08-pozisyon')).toBe(1);
    expect(yazi(r, 'p08-kz')).toBe('+$39.95');
    expect(yazi(r, 'p08-mark')).toBe('$64,640.00');
    expect(yazi(r, 'p08-ucret')).toBe('-$10.05');
    expect(yazi(r, 'p08-funding')).toBe('$0.00 · next in 40:00');
    expect(say(r, 'p08-durum')).toBe(0);
    expect(yazi(r, 'p08-not')).toBe(EN['sk.train.p08.boyutSabit']);
    expect(yazi(r, 'p08-son')).toBe('$64,641.50');
    expect(sonGrafik().kaynak).toEqual({ tur: 'perpMark', canli: 64640 });
    expect(sonGrafik().cizgiler.map(c => [c.id, c.stil])).toEqual([['train.entry', 'duz'], ['train.liq', 'kesik']]);
    const once = yenile();
    await ertele(3000);
    expect(yenile() - once).toBe(3);
    await act(async () => { r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('pozisyon OFFLINE (sunucu canlı vermedi ya da okuma hatası): «—» · akış yok satırı · kaydırıcı + CLOSE kilitli · tazeleme durur', async () => {
    for (const o of [{ tur: turOf(fikstur().gorunur.cevrimdisi) }, { tur: turOf(fikstur().gorunur.canli), okumaHatasi: { tur: 'ulasilamadi' } as TrainHatasi }]) {
      const { r, yenile } = await kur(o);
      expect([yazi(r, 'p08-kz'), yazi(r, 'p08-mark'), yazi(r, 'p08-mesafe')]).toEqual(['—', '—', '—']);
      expect(yazi(r, 'p08-durum')).toBe(EN['sk.train.p08.akisYok']);
      expect(r.root.findAll(n => n.props.testID === 'p08-kaydirici' && n.props.acik !== undefined)[0].props.acik).toBe(false);
      expect(r.root.findAll(n => n.props.testID === 'p08-kapat' && n.props.acik !== undefined)[0].props.acik).toBe(false);
      expect(say(r, 'p08-kapat-sebep')).toBe(1);
      if (o.okumaHatasi) { const once = yenile(); await ertele(3000); expect(yenile()).toBe(once); }
      await act(async () => { r.unmount(); });
    }
  });
  olcumlu(hazir, 'iOS/Server')('tasfiye ediliyor: LIQUIDATING… · satır zarar · kilitli; funding anı geçti → kayıt bekleniyor', async () => {
    const a = await kur({ tur: turOf(fikstur().gorunur.tasfiye) });
    expect(metin(a.r)).toContain(EN['sk.train.tasfiye.tasfiyeEdiliyor']);
    expect(yazi(a.r, 'p08-durum')).toBe(EN['sk.train.p08.tasfiyeEdiliyorSatir']);
    expect(a.r.root.findAll(n => n.props.testID === 'p08-kapat' && n.props.acik !== undefined)[0].props.acik).toBe(false);
    await act(async () => { a.r.unmount(); });
    jest.setSystemTime(1_762_070_400_500);
    const b = await kur({ tur: turOf(fikstur().gorunur.canli) });
    expect(yazi(b.r, 'p08-funding')).toBe(EN['sk.train.tasfiye.fundingBekliyor']);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('kaydırıcı: sürüklerken ≤ 4/sn önizleme (yalnız taslak değişince), RED → karar yok + not; kısıldı → karar + not; CLOSE gövdesi', async () => {
    const cev: Record<number, string> = { 50: 'red', 1: 'kisildi' };
    const { r, sorgular, kararlar } = await kur({ tur: turOf(fikstur().gorunur.canli), onizlemeCevabi: s => fikstur().onizleme[cev[s.kaldirac as number] ?? 'kisildi'] });
    await kaydir(r, 'p08-kaydirici', 50, false);
    expect(yazi(r, 'p08-kaldirac')).toBe('50x');
    await ertele(250);
    expect(sorgular).toEqual([{ kaldirac: 50 }]);
    await ertele(1000);
    expect(sorgular).toHaveLength(1);
    expect(yazi(r, 'p08-not')).toBe(EN['sk.train.tasfiye.red']);
    await kaydir(r, 'p08-kaydirici', 50, true);
    expect(kararlar).toEqual([]);
    expect(yazi(r, 'p08-not')).toBe(EN['sk.train.tasfiye.red']);
    await kaydir(r, 'p08-kaydirici', 1, false);
    await ertele(250);
    await kaydir(r, 'p08-kaydirici', 1, true);
    expect(kararlar).toEqual([['t1', { islem: 'kaldirac', kaldirac: 1 }]]);
    expect(yazi(r, 'p08-not')).toBe(`${EN['sk.train.tasfiye.kisildi']} · 4x`);
    await bas(r, 'p08-kapat');
    expect(kararlar.at(-1)).toEqual(['t1', { islem: 'kapat' }]);
    await act(async () => { r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('karar cevabı: 409 fiyatYok → P08 akış satırı (soluk) · saat başı amber · 400 kırmızı; çözülemeyen görünür durum → iskelet', async () => {
    expect([p08HataMetni({ tur: 'fiyatYok' }), p08HataRolu({ tur: 'fiyatYok' }), p08HataRolu({ tur: 'saatOturuyor' }), p08HataRolu({ tur: 'fundingBekliyor' })])
      .toEqual([EN['sk.train.p08.akisYok'], 'soluk', 'amber', 'amber']);
    const { r } = await kur({ tur: turOf(fikstur().gorunur.canli), kararVer: async () => ({ tur: 'fiyatYok' }) });
    await bas(r, 'p08-kapat');
    expect(yazi(r, 'p08-karar')).toBe(EN['sk.train.p08.akisYok']);
    await act(async () => { r.unmount(); });
    const b = await kur({ tur: turOf(fikstur().bozuk.yonYok) });
    expect([say(b.r, 'train-kalip-iskelet'), say(b.r, 'p08-kutu'), say(b.r, 'p08-pozisyon')]).toEqual([1, 0, 0]);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(hazir, 'iOS/Server')('TR: kutu ve pozisyon iOS baytıyla', async () => {
    dilde('tr');
    const a = await kur({ onizlemeCevabi: s => ({ ...(fikstur().onizleme.acilis as object), secim: { yon: s.yon, kaldirac: s.kaldirac, teminat: s.teminat } }) });
    expect(metin(a.r)).toContain(TR['sk.train.p08.yeniPozisyon']);
    await ertele(400);
    expect(yazi(a.r, 'p08-kutu-ucret')).toBe('-$2,50');
    await act(async () => { a.r.unmount(); });
    const b = await kur({ tur: turOf(fikstur().gorunur.canli) });
    expect([yazi(b.r, 'p08-kz'), yazi(b.r, 'p08-mark')]).toEqual(['+$39,95', '$64.640,00']);
    expect(yazi(b.r, 'p08-funding')).toMatch(/^\$0,00 · sıradakine (40:00|39:59)$/);
    await act(async () => { b.r.unmount(); });
  });
  olcumlu(iosVar, 'iOS')('karne bölümleri: son kapanış (tasfiye dökümü + başa baş ek ATR) · POSITIONS · IFLAS rozeti', async () => {
    const f = karneFiksturu();
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P08SonKapanis tur={{ sonuc: f.tekil[0].sonuc }} ucretOrani={0.001} />); });
    expect(yazi(r, 'p08-son-sure')).toBe('15:35:59');
    expect(metin(r)).toContain('LIQUIDATED');
    expect(metin(r)).toContain('-$4.92 · 0.1%');
    expect(metin(r)).toContain('0.41 ATR');
    await act(async () => { r.unmount(); });
    await act(async () => { r = ReactTestRenderer.create(<P08Karnesi ders={{ id: 'P08', kalip: 'tasfiye', sonucCumleleri: {} }} sefer={seferOf({ durum: 'IFLAS' })} karne={f.iflasKarne} />); });
    expect(metin(r)).toContain('POSITIONS');
    expect(metin(r).toLowerCase()).toContain('campaign over');
    await act(async () => { r.unmount(); });
    await act(async () => { r = ReactTestRenderer.create(<P08SonKapanis tur={{ sonuc: { kapanis: 'x' } }} ucretOrani={0.001} />); });
    expect(r.toJSON()).toBeNull();
    await act(async () => { r.unmount(); });
  });
});

// ── T5 · doktrin ──────────────────────────────────────────────────────────

describe('T5 doktrin', () => {
  it('P08 dosyalarında istek yolu, yüzde çarpanı, literal renk, toUpperCase yok', () => {
    for (const f of ['kalip/KalipTasfiye.tsx', 'kalip/tasfiye/sunum.ts', 'kalip/tasfiye/P08Parcalar.tsx']) {
      const src = fs.readFileSync(path.join(D, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|toUpperCase|#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(src)]).toEqual([f, false]);
    }
  });
});

// ── T6 · kayıt satırları ──────────────────────────────────────────────────

describe('T6 kayıt satırları', () => {
  olcumlu(iosVar, 'iOS')('tasfiye kayıtlı + oynanır; KALIP_KARNELERI.P08 · KALIP_TUR_BOLUMLERI.P08; TrainKarne son kapanışı tur satırlarından önce çizer', async () => {
    expect(KALIP_KAYDI.tasfiye).toBe(KalipTasfiye);
    expect(KALIP_KAYDI.tasfiye).not.toBe(KalipIskeleti);
    expect([oynanirMi('tasfiye'), dersOynanirMi({ id: 'P08', kalip: 'tasfiye', sabitler: {} })]).toEqual([true, true]);
    expect([KALIP_KARNELERI.P08 !== null, KALIP_TUR_BOLUMLERI.P08 !== undefined]).toEqual([true, true]);
    const f = karneFiksturu();
    const v = f.tekil[0];
    const tur = turOf(null, { durum: 'KAPANDI', sonuc: v.sonuc, netP1x: v.netP1x, ucretP1x: v.ucretP1x });
    const ders = { id: 'P08', kalip: 'tasfiye', sonucCumleleri: {}, sabitler: { FEE: { deger: 0.001 } } } as unknown as DersDetay;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<TrainKarne sefer={seferOf({ turlar: [tur], karne: v.karne })} tur={tur} ders={ders} />); });
    expect(say(r, 'p08-son-kapanis')).toBe(1);
    expect(say(r, 'p08-karne')).toBe(1);
    expect(metin(r)).toContain('-$4.92 · 0.1%');
    await act(async () => { r.unmount(); });
  });
});
