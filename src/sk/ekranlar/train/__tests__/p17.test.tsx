/**
 * R-17 · P17 `kabul-ret` (TRAIN-ESLIK dalga 2) — iOS `SKKalipKabulRet` + `SKP17Parcalari` + `SKP17Karnesi` ikizine ve Server'a çivili.
 *   T1 saf katman = iOS nöbetinin KENDİ probe'u `sk_p17_kabul_ret_probe.swift`, iOS fikstürü `sk_p17_t9_fikstur.json` (Server Zod'undan
 *      geçmiş cevaplar) üzerinde, RN okuyucularından geçerek. Probe tablo değil Swift iddiası yazar: burada elle aktarıldı; P17-SAF,
 *      P17K-SAF, probe, iki fikstür ve kalıp dosyası sha ile çivili (iOS bir vakayı ya da kuralı değiştirirse 🔴, yeniden aktar).
 *   T2 Server: P17 `kabul-ret` ve `denetimli` (K3: RN_OYNANAN_KALIPLAR'da yok); ders sabitleri = vektör sabitleri = iOS vitrin dersi;
 *      ret/kilit nedenleri Server'ın kendi listeleri; gövde ve sorgu üretilmiş Server şemasından geçer; vektör retleri sözlü.
 *   T3 söz: P17 dosyalarının çağırdığı her anahtar EN + TR katalogda (katalog = iOS baytı, `cikar.mjs --dogrula`).
 *   T4 görünüm EN + TR, iOS vitrin fikstürünün hâlleri (cihaz karesinin kendi durumları; karneler Server'ın kendi işlevleri):
 *      taslak kartı · ret · kilit · boş · çevrimdışı · kayıt · bölge satırları · odak (bekleyen · puanlanan · yok) · tuşlar →
 *      gövde · YENİDEN yerel · önizleme sorgusu taslakla · grafik sembolü taban ad (X199) · olay tostu + kuyruk · karne beş hâl.
 *   T5 doktrin · T6 kayıt satırları.
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
const mockSoket = { bagli: true };
jest.mock('../../../../providers/WebSocketProvider/WebSocketProvider', () => ({
  useWebSocket: () => ({ durum: mockSoket.bagli ? 'bagli' : 'adres_yok', isConnected: mockSoket.bagli, subscribeMessages: () => () => {}, sendMessage: () => {} }),
}));
const mockGrafik: { p: Array<Record<string, unknown>> } = { p: [] };
jest.mock('../grafik/TrainGrafigi', () => ({
  TrainGrafigi: (p: Record<string, unknown>) => { mockGrafik.p.push(p); return null; },
}));
const mockFx: string[] = [];
jest.mock('../../../fx/fx', () => ({
  fx: { eylem: (a: string) => { mockFx.push(a); }, sistem: (a: string) => { mockFx.push(a); } },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../kalip/kabulRet/sunum';
import { KalipKabulRet, P17Govdesi, kilitSatiri, retSatiri } from '../kalip/KalipKabulRet';
import { P17Karnesi, karneBolgeleri } from '../kalip/kabulRet/P17Parcalar';
import { KALIP_KAYDI, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi, oynanirMi } from '../bicim';
import { KALIP_KARNELERI } from '../karne/kalipKarnesi';
import { TrainKarne } from '../karne/TrainKarne';
import { gorunurOku, kararOku, onizlemeOku, karneOku, turKarnesiOku } from '../tipler/kabul-ret';
import { KABUL_RET_RET_NEDENLERI } from '../sozlesme/sunucu';
import { dersCoz, seferCoz, type DersDetay, type Sefer } from '../tipler';
import type { OnizlemeSorgusu, TrainHatasi } from '../servis';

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
afterEach(() => dilde('en'));

type Ad<T> = { ad: string; yanit: T };
type T9 = { gorunurDurum: Ad<unknown>[]; onizleme: Ad<unknown>[]; turKarnesi: Ad<unknown>[]; dersKarnesi: Ad<unknown>[] };
const t9 = (): T9 => JSON.parse(git(IOS, 'tools/numbers/sk_p17_t9_fikstur.json')!);
const gd = (ad: string): S.Gorunur => {
  const v = gorunurOku(t9().gorunurDurum.find(x => x.ad === ad)!.yanit);
  if (!v) throw new Error(`t9 gorunurDurum ${ad}: RN okuyucusu reddetti`);
  return v;
};
const on = (ad: string): S.Onizleme => {
  const v = onizlemeOku(t9().onizleme.find(x => x.ad === ad)!.yanit);
  if (!v) throw new Error(`t9 onizleme ${ad}: RN okuyucusu reddetti`);
  return v;
};

// ── T1 · iOS probe ────────────────────────────────────────────────────────

describe('T1 saf katman = iOS sk_p17_kabul_ret_probe (fikstür sk_p17_t9_fikstur.json)', () => {
  olcumlu(iosVar, 'iOS')(`T1a aktarılan bloklar ref'tekiler (iOS ${IOS.ref}; değişirse yeniden aktar)`, () => {
    const PARCA = git(IOS, 'CryptoHighway/SK/Train/SKP17Parcalari.swift')!;
    const KARNE = git(IOS, 'CryptoHighway/SK/Train/SKP17Karnesi.swift')!;
    expect({
      saf: sha12(/\/\/ P17-SAF:BAS\n([\s\S]*?)\/\/ P17-SAF:SON/.exec(PARCA)![1]),
      ksaf: sha12(/\/\/ P17K-SAF:BAS\n([\s\S]*?)\/\/ P17K-SAF:SON/.exec(KARNE)![1]),
      probe: sha12(git(IOS, 'tools/numbers/sk_p17_kabul_ret_probe.swift')!),
      t9: sha12(git(IOS, 'tools/numbers/sk_p17_t9_fikstur.json')!),
      vitrin: sha12(git(IOS, 'tools/numbers/sk_p17_vitrin_fikstur.json')!),
      kalip: sha12(git(IOS, 'CryptoHighway/SK/Train/Kalip/SKKalipKabulRet.swift')!),
    }).toEqual({ saf: '51e6aef1bf71', ksaf: '571f3d54b614', probe: 'a1947ab13284', t9: '2de364d0ede3', vitrin: '35ecc9caddec', kalip: '52c4d7b76ff1' });
  });

  const vakalar = () => {
    const bekleme = gd('bekleme'), kilitli = gd('kilitli'), okunmus = gd('okunmus');
    return {
      bekleme, kilitli, okunmus,
      w: S.bolge(bekleme.bolgeler[0]), e: S.bolge(kilitli.bolgeler[1]),
      held: S.bolge(okunmus.bolgeler[0]), broken: S.bolge(okunmus.bolgeler[1]), void_: S.bolge(okunmus.bolgeler[2]),
      tAcik: on('taslak-acik'), tZiyaret: on('taslak-ziyaret-yok'), tYakin: on('taslak-fiyata-yakin'),
      taslaksiz: on('taslaksiz'), kOffline: on('kilit-offline'), kDolu: on('kilit-tur-dolu'),
    };
  };

  olcumlu(iosVar, 'iOS')('durum sözü + rolü · doğru/yanlış · tost kuyruğu · okuma sözü', () => {
    const { w, e, held, broken, void_ } = vakalar();
    expect(['held', 'broken', 'wait', 'eval', 'flat', 'expired', 'void', '·yeni·'].map(S.durumAnahtari)).toEqual([
      'sk.train.p17.durum.held', 'sk.train.p17.durum.broken', 'sk.train.durum.bekliyor', 'sk.train.p04.durum.eval',
      'sk.train.p04.durum.flat', 'sk.train.p04.durum.expired', 'sk.train.p04.durum.void', 'sk.train.p04.durum.void']);
    expect(['held', 'broken', 'eval', 'wait', 'flat', 'expired', 'void'].map(S.durumRolu)).toEqual(['veri', 'zarar', 'amber', 'soluk', 'soluk', 'soluk', 'soluk']);
    expect(S.aktif('wait') && S.aktif('eval') && !S.aktif('held') && !S.aktif('void')).toBe(true);
    expect(S.sinanmis('held') && S.sinanmis('broken') && S.sinanmis('flat') && !S.sinanmis('expired') && !S.sinanmis('void')).toBe(true);
    expect([S.dogruAnahtari(true), S.dogruAnahtari(false), S.dogruAnahtari(null)]).toEqual(['sk.train.p09.dogru', 'sk.train.p09.yanlis', null]);
    expect([S.dogruRolu(true), S.dogruRolu(false)]).toEqual(['kazanc', 'zarar']);
    expect([S.kuyrukAnahtari(true), S.kuyrukAnahtari(false), S.kuyrukAnahtari(null)]).toEqual(['sk.train.p17.olay.dogru', 'sk.train.p17.olay.yanlis', null]);
    expect([S.dogruAnahtari(held.dogru), S.dogruAnahtari(broken.dogru)]).toEqual(['sk.train.p09.dogru', 'sk.train.p09.yanlis']);
    expect([S.dogruAnahtari(void_.dogru), S.dogruAnahtari(w.dogru), S.dogruAnahtari(e.dogru)]).toEqual([null, null, null]);
    expect([S.okumaAnahtari('KABUL'), S.okumaAnahtari('RET'), S.okumaAnahtari(null), S.okumaAnahtari('YENIDEN')]).toEqual(['sk.train.p17.okuma.KABUL', 'sk.train.p17.okuma.RET', null, null]);
  });

  olcumlu(iosVar, 'iOS')('biçim EN + TR (sabit haneli P17 tablosu, KARAR 154 b)', () => {
    const { w, e, held } = vakalar();
    expect([S.ad('S', 1), S.ad('R', 2), S.ad(held.side, held.n)]).toEqual(['S1', 'R2', 'S1']);
    expect([S.fitil(0.62, 'en'), S.fitil(0.62, 'tr'), S.fitil(null, 'en'), S.fitil(1.2, 'en'), S.fitil(0, 'en'), S.fitil(e.ol.fitil, 'en'), S.fitil(w.ol.fitil, 'tr')])
      .toEqual(['62%', '%62', '—', '—', '0%', '—', '%62']);
    expect([S.govde(3, 1, 'en'), S.govde(w.ol.govde1, w.ol.govde4, 'tr'), S.ziyaret(w.ol.ziyaret, 'en')]).toEqual(['3 · 1', '3 · 1', '2']);
    expect(S.aralik(97150, 97420.5, 'en')).toContain('97,150');
    expect(S.aralik(97150, 97420.5, 'tr')).toContain('97.150');
    expect(S.aralik(97150, 97420.5, 'en').split(' – ')).toHaveLength(2);
    expect([S.uzaklik(2.01, 829.6, 'en'), S.uzaklik(2.01, 829.6, 'tr'), S.uzaklik(null, null, 'en')]).toEqual(['2.01 ATR · $830', '2,01 ATR · $830', '—']);
    expect(S.uzaklik(w.uzaklikAtr, w.uzaklikFiyat, 'en').startsWith('2.01 ATR')).toBe(true);
    expect(S.uzaklik(e.uzaklikAtr, e.uzaklikFiyat, 'en')).toBe('—');
    expect([S.geriHareket(0.29, 1, 'en'), S.geriHareket(0.29, 1, 'tr'), S.geriHareket(null, 1, 'en'), S.geriHareket(1.04, null, 'en'), S.geriHareket(held.bestAtr, 1, 'en')])
      .toEqual(['0.29 / 1.00 ATR', '0,29 / 1,00 ATR', '— / 1.00 ATR', '1.04 / — ATR', '1.04 / 1.00 ATR']);
    expect([S.yukseklik(0.66, 'en'), S.yukseklik(0.66, 'tr')]).toEqual(['0.66', '0,66']);
    const saat = () => '10:00';
    expect(S.anVeFiyat(1, 98250.1, saat, 'en').startsWith('10:00 · $98,250')).toBe(true);
    expect([S.anVeFiyat(null, 98250.1, saat, 'en'), S.anVeFiyat(1, null, saat, 'en')]).toEqual(['—', '—']);
  });

  olcumlu(iosVar, 'iOS')('MUM n/K · N1 ATR başlığı', () => {
    const { e, held, kilitli, bekleme, tAcik } = vakalar();
    expect([S.mum('eval', 2, 6), S.mum('eval', null, 6), S.mum('eval', 9, 6), S.mum('held', 3, 6), S.mum('broken', 9, 6), S.mum('flat', null, 6)]).toEqual([3, 1, 6, 3, 6, 0]);
    expect([S.mum('wait', null, 6), S.mum('void', null, 6), S.mum('expired', 2, 6), S.mum('eval', 2, 0)]).toEqual([null, null, null, 1]);
    expect([S.mum(e.st, e.closes, e.puanMumu), S.mum(held.st, held.closes, held.puanMumu), S.mumSozu(3, 6, 'en') as unknown]).toEqual([3, 3, '3 / 6']);
    expect([S.atrBaslik(412.75, 400), S.atrBaslik(null, 400), S.atrBaslik(null, null)]).toEqual([412.75, 400, null]);
    expect([S.atrBaslik(kilitli.atr, tAcik.atr), S.atrBaslik(bekleme.atr, null)]).toEqual([412.75, 412.75]);
    // Pilot `'$'+f0(atrNow)`: başlık tam dolar.
    expect([S.atrBaslikMetni(412.75, 'en'), S.atrBaslikMetni(null, 'en'), S.atrBaslikMetni(1412.75, 'tr')]).toEqual(['$413', '—', '$1.413']);
  });

  olcumlu(iosVar, 'iOS')('liste · odak · bant', () => {
    const { w, e, held, broken, void_, tAcik } = vakalar();
    const hepsi = [void_, broken, held, e, w];
    expect(S.liste(hepsi).map(z => z.id)).toEqual(['kr-1', 'kr-2', 'kr-2']);
    expect(S.liste([void_, broken, held]).map(z => z.st)).toEqual(['broken', 'held', 'void']);
    expect(S.liste([e, w]).map(z => z.n)).toEqual([1, 2]);
    expect([S.liste([]).length, S.liste(hepsi).length]).toEqual([0, 3]);
    expect(S.odak([w, e, held])?.id).toBe(e.id);
    expect(S.odak([w, held, broken])?.st).toBe('broken');
    expect(S.odak([w, void_])?.id).toBe(w.id);
    expect(S.odak([void_])).toBeNull();
    const uzak: S.Bolge = { ...w, id: 'u', n: 9, side: 'R', okuma: 'KABUL', y0: 1, y1: 2, lockT: 0, lockP: 1, uzaklikAtr: 5, uzaklikFiyat: 2000, tutmaEsigi: 1, kirilmaKapanisi: 2, puanMumu: 6 };
    const uzakliksiz: S.Bolge = { ...uzak, id: 'x', n: 8, uzaklikAtr: null, uzaklikFiyat: null };
    expect(S.odak([uzak, w, uzakliksiz])?.id).toBe(w.id);
    expect(S.odak([uzakliksiz])).toBeNull();
    const b = S.bantlar([w, e, held, void_], 1762490000000);
    expect(b.map(x => x.rol)).toEqual(['destek', 'direnc', 'soluk']);
    expect(b.map(x => x.dolgu)).toEqual([0.16, 0.16, 0.1]);
    expect(S.bantlar([held], null)).toEqual([]);
    expect(S.bantlar([w], null)).toHaveLength(1);
    expect([b[0].ust, b[0].alt]).toEqual([97420.5, 97150]);
    expect(S.taslakBandi(97420.5, 97150)).toEqual({ id: 'taslak', ust: 97420.5, alt: 97150, rol: 'taslak', dolgu: 0.22 });
    expect(S.taslakBandi(tAcik.taslak!.y0, tAcik.taslak!.y1).ust).toBe(97420.5);
    expect([S.bantRengi('destek'), S.bantRengi('direnc'), S.bantRengi('soluk'), S.bantRengi('taslak')]).toEqual(['veri', 'zarar', 'soluk', 'amber']);
  });

  olcumlu(iosVar, 'iOS')('panel önceliği · kilit / ret sözleri · tuşlar · çizim kilidi · taslak tarafı', () => {
    const { kilitli, tZiyaret, tYakin, tAcik, taslaksiz, kOffline, kDolu } = vakalar();
    const p = (o: Partial<Parameters<typeof S.panel>[0]>) => S.panel({ okumaDustu: false, grafikCevrimdisi: false, onizlemeVar: true, onizlemeNeden: null, kayitBekleniyor: false, taslakVar: false, serbest: 3, ...o });
    expect(p({ okumaDustu: true, kayitBekleniyor: true, taslakVar: true })).toEqual({ tur: 'cevrimdisi' });
    expect(p({ grafikCevrimdisi: true, taslakVar: true })).toEqual({ tur: 'cevrimdisi' });
    expect(p({ onizlemeNeden: kOffline.neden })).toEqual({ tur: 'cevrimdisi' });
    expect(p({ kayitBekleniyor: true, taslakVar: true })).toEqual({ tur: 'kayit' });
    expect(p({ onizlemeNeden: 'MAXZ', taslakVar: true, serbest: 0 })).toEqual({ tur: 'taslak' });
    expect(p({ onizlemeNeden: 'HAZIR_DEGIL' })).toEqual({ tur: 'kilit', neden: 'HAZIR_DEGIL' });
    expect(p({ onizlemeNeden: kDolu.neden, serbest: kDolu.serbest })).toEqual({ tur: 'kilit', neden: 'TUR_DOLU' });
    expect(p({ onizlemeNeden: '·yeni·' })).toEqual({ tur: 'kilit', neden: '·yeni·' });
    expect(p({ onizlemeNeden: taslaksiz.neden, serbest: taslaksiz.serbest })).toEqual({ tur: 'bos', serbest: 3 });
    expect(p({ serbest: null })).toEqual({ tur: 'bos', serbest: null });
    expect(p({ onizlemeVar: false, serbest: null })).toEqual({ tur: 'yukleniyor' });
    expect(p({ onizlemeVar: false, kayitBekleniyor: true, serbest: null })).toEqual({ tur: 'kayit' });
    expect(p({ kayitBekleniyor: kilitli.kayitBekleniyor, serbest: kilitli.sayac.serbest })).toEqual({ tur: 'kayit' });
    expect(['MAXZ', 'TUR_DOLU', 'HAZIR_DEGIL', 'OFFLINE', '·yeni·'].map(S.kilitAnahtari)).toEqual([
      'sk.train.p17.ret.MAXZ', 'sk.train.p17.ret.TUR_DOLU', 'sk.train.p17.kilit.HAZIR_DEGIL', 'sk.train.p17.kilit.OFFLINE', null]);
    for (const r of ['MAXZ', 'FIYATI_KAPSIYOR', 'FIYATA_YAKIN', 'TUR_DOLU', 'ZIYARET_YOK']) expect(S.retAnahtari(r)).toBe(`sk.train.p17.ret.${r}`);
    expect(S.retAnahtari('·yeni·')).toBeNull();
    expect([S.retAnahtari(String(tZiyaret.taslak!.ret)), S.retAnahtari(String(tYakin.taslak!.ret))]).toEqual(['sk.train.p17.ret.ZIYARET_YOK', 'sk.train.p17.ret.FIYATA_YAKIN']);
    expect(S.TUS_SIRASI).toEqual(['KABUL', 'RET', 'YENIDEN']);
    const ret = (o: S.Onizleme) => (o.taslak?.ret == null ? null : String(o.taslak.ret));
    expect([S.tusAcik(tAcik.kilitAcik, ret(tAcik), false, false), S.tusAcik(tZiyaret.kilitAcik, ret(tZiyaret), false, false), S.tusAcik(kDolu.kilitAcik, ret(kDolu), false, false)]).toEqual([true, false, false]);
    expect([S.tusAcik(true, null, true, false), S.tusAcik(true, null, false, true), S.tusAcik(true, '·yeni·', false, false), S.tusAcik(false, null, false, false)]).toEqual([false, false, false, false]);
    expect([S.cizimKilitli(false, true, true), S.cizimKilitli(true, true, true), S.cizimKilitli(false, false, true), S.cizimKilitli(false, null, true), S.cizimKilitli(false, true, false)])
      .toEqual([false, true, true, true, true]);
    expect([S.taslakTarafi(100, 120, 90), S.taslakTarafi(100, 120, 200), S.taslakTarafi(100, 120, null)]).toEqual(['S', 'R', null]);
  });

  olcumlu(iosVar, 'iOS')('karne (I-P17b): tablo · VOID dipnotu · kare 4 · kapanış · kare 5 · TÜM TURLAR', () => {
    const z = (n: number, side: string, st: string, okuma: string | null, fitil: number | null, dogru: boolean | null) =>
      ({ n, side, st, ...(okuma ? { okuma } : {}), ol: fitil === null ? {} : { fitil }, ...(dogru === null ? {} : { dogru }) });
    const zs = [z(1, 'S', 'held', 'RET', 0.62, true), z(2, 'R', 'broken', 'KABUL', null, false), z(3, 'S', 'void', 'RET', 0.5, null), z(4, 'R', 'wait', '?', 1.2, null)];
    const s = S.bolgeSatirlari(zs, 'en');
    expect(s).toHaveLength(4);
    expect([s[0].ad, s[1].ad]).toEqual([{ metin: 'S1', rol: 'veri' }, { metin: 'R2', rol: 'zarar' }]);
    expect(s.map(x => x.okuma.metin)).toEqual(['REJECTED', 'ACCEPTED', 'REJECTED', '—']);
    expect([s[0].fitil.metin, s[1].fitil.metin, s[3].fitil.metin]).toEqual(['62%', '—', '—']);
    expect([s[0].sonuc, s[1].sonuc, s[2].sonuc]).toEqual([{ metin: 'TURNED', rol: 'veri' }, { metin: 'THROUGH', rol: 'zarar' }, { metin: 'VOID · NO DATA', rol: 'soluk' }]);
    expect([s[0].isaret, s[1].isaret, s[2].isaret]).toEqual([{ metin: 'RIGHT', rol: 'kazanc' }, { metin: 'WRONG', rol: 'zarar' }, { metin: '—', rol: 'soluk' }]);
    expect(S.bolgeSatirlari([{ n: 'x' }, 'y'], 'en')).toEqual([]);
    expect(S.voidDipnotlari(zs)).toEqual(['S3: no trade record for its touch. VOID, no points.']);
    expect(S.voidDipnotlari([zs[0]])).toEqual([]);

    const tg: S.TurGirdisi = { okunan: 3, ulasti: 2, dogruA: 1, dogruB: 2, retA: 1, retB: 2, kabulA: 0, kabulB: 0, kilitAtr: 319.28, voidN: 1 };
    const say = S.sayilar(tg, 'en');
    expect(say.map(x => x.etiket)).toEqual(['CALLED', 'REACHED BY PRICE', 'READ RIGHT', 'REJECTED → TURNED', 'ACCEPTED → NO TURN', 'ATR AT LOCK · AVG', 'VOID']);
    expect(say.map(x => x.deger.metin)).toEqual(['3', '2', '1 / 2', '1 / 2', '—', '$319.28', '1']);
    expect([say[2].deger.rol, say[4].deger.rol, say[5].deger.rol]).toEqual(['kazanc', 'soluk', 'veri']);
    const bos = S.sayilar({ ...tg, okunan: 0, ulasti: 0, dogruA: 0, dogruB: 0, retA: 0, retB: 0, kilitAtr: null, voidN: 0 }, 'en');
    expect([bos.length, [...new Set(bos.map(x => x.deger.metin))]]).toEqual([6, ['—']]);
    expect(S.sayilar(tg, 'tr')[5].deger.metin).toBe('$319,28');
    expect([S.okunanVar({ tur: { okunan: 1 } }), S.okunanVar({ tur: { okunan: 0 } }), S.okunanVar(null)]).toEqual([true, false, false]);

    const kap = (d: string, v = false) => S.kapanis({ seferDurumu: d, turVoid: v, turCumlesi: 'TUR', sureSatiri: 'SURE', seriSatiri: 'SERI' });
    expect(kap('ACIK')).toEqual({ rozet: { metin: 'OPEN', rol: 'soluk' }, aciklama: 'TUR' });
    expect(kap('ACIK', true).rozet.metin).toBe('OPEN');
    expect(kap('SURESI_DOLDU')).toEqual({ rozet: { metin: 'EXPIRED', rol: 'soluk' }, aciklama: 'SURE' });
    expect(kap('SURESI_DOLDU', true).rozet.metin).toBe('EXPIRED');
    expect(kap('BITTI', true)).toEqual({ rozet: { metin: 'VOID · NO DATA', rol: 'vurgu' }, aciklama: null });
    expect(kap('VOID').rozet.metin).toBe('VOID · NO DATA');
    expect(kap('BITTI')).toEqual({ rozet: { metin: 'Daily Streak', rol: 'kazanc' }, aciklama: 'SERI' });
    expect(kap('·bilinmeyen·')).toEqual({ rozet: { metin: '—', rol: 'soluk' }, aciklama: null });

    const hazir: S.DersGirdisi = { okunan: 6, puanlanan: 5, dogruSayisi: 3, dogruOk: 3, dogruN: 5, ortFitil: 0.558, ortZiyaret: 2.4, hicUlasilmadi: 1, kilitAtr: 319.28 };
    const d = S.ders(hazir, 'en');
    expect([d.baslik, d.dogru, d.sayilar.map(x => x.deger.metin), d.bos]).toEqual(['AFTER 5 SCORED ZONES', { metin: '3 / 5', rol: 'kazanc' }, ['56%', '2.4', '1', '$319.28'], null]);
    const bek = S.ders({ okunan: 9, puanlanan: 2, dogruSayisi: 1, dogruOk: null, dogruN: null, ortFitil: null, ortZiyaret: null, hicUlasilmadi: 7, kilitAtr: null }, 'en');
    expect([bek.baslik, bek.dogru, [...new Set(bek.sayilar.map(x => x.deger.metin))], bek.bos]).toEqual([
      'READ RESULTS', { metin: '—', rol: 'soluk' }, ['—'], 'The sentence comes after 3 scored zones, from your own reads. Scored so far: 2.']);
    expect([S.tumTurlar(hazir, 'en'), S.tumTurlar(null, 'en'), S.tumTurlar({ ...hazir, okunan: 0 }, 'en'), S.atrOrt(null, 'en')]).toEqual(['6 called · 5 scored · 3 right', '—', '—', '—']);
  });

  olcumlu(iosVar, 'iOS')('t9 karne fikstürleri RN okuyucularından ve girdi aynalarından geçer', () => {
    const f = t9();
    for (const x of f.turKarnesi) expect([x.ad, turKarnesiOku(x.yanit) !== null, S.turGirdisi(x.yanit) !== null]).toEqual([x.ad, true, true]);
    for (const x of f.dersKarnesi) expect([x.ad, karneOku(x.yanit) !== null, S.dersGirdisi(x.yanit) !== null]).toEqual([x.ad, true, true]);
    expect(S.turGirdisi({ okunan: 'x' })).toBeNull();
    expect(S.dersGirdisi({})).toBeNull();
  });
});

// ── T2 · Server ───────────────────────────────────────────────────────────

const sunucuDersi = () => JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p17.json')!) as { kalip: string; durum: string; sabitler: Record<string, { deger: unknown }> };
const vitrin = () => JSON.parse(git(IOS, 'tools/numbers/sk_p17_vitrin_fikstur.json')!) as {
  ders: unknown; dersTr: unknown; haller: Record<string, { sefer: unknown; onizleme: unknown; taslak: S.Taslak | null }>;
};

describe('T2 Server', () => {
  olcumlu(serverVar && iosVar, 'Server/iOS')('P17 kabul-ret denetimli (K3); sabitler = vektör = iOS vitrin dersi', () => {
    const d = sunucuDersi();
    expect([d.kalip, d.durum]).toEqual(['kabul-ret', 'denetimli']);
    expect([oynanirMi('kabul-ret'), dersOynanirMi({ id: 'P17', kalip: 'kabul-ret', sabitler: {} })]).toEqual([false, false]);
    const v = JSON.parse(git(SERVER, 'tests/sk/train/vektorler/p17.json')!) as { kalip: string; ders: string; sabitler: Record<string, unknown> };
    expect([v.kalip, v.ders]).toEqual(['kabul-ret', 'P17']);
    expect(Object.fromEntries(Object.entries(d.sabitler).map(([k, x]) => [k, x.deger]))).toEqual(v.sabitler);
    const vd = dersCoz(vitrin().ders)!;
    expect(Object.fromEntries(Object.entries(vd.sabitler).map(([k, x]) => [k, x?.deger]))).toEqual(v.sabitler);
  });
  olcumlu(serverVar, 'Server')('ret/kilit nedenleri Server listeleri; gövde + sorgu üretilmiş şemadan geçer; vektör retleri sözlü', () => {
    const sema = git(SERVER, 'src/features/sk-train/train.schema.ts')!;
    expect(sema).toMatch(/KABUL_RET_RET_NEDENLERI = \[\.\.\.BOLGE_RET_NEDENLERI, 'ZIYARET_YOK'\]/);
    expect([...KABUL_RET_RET_NEDENLERI].sort()).toEqual([...S.RET_NEDENLERI].sort());
    const kilit = /KABUL_RET_KILIT_NEDENLERI = \[([^\]]*)\]/.exec(sema)![1].match(/'(\w+)'/g)!.map(x => x.slice(1, -1));
    for (const n of kilit) expect([n, S.kilitAnahtari(n) !== null]).toEqual([n, true]);
    const x: S.Taslak = { a: 97150, b: 97420.5, dokunus: false };
    expect(kararOku(S.karar(x, 'KABUL'))).toEqual({ cizim: { a: 97150, b: 97420.5, dokunus: false }, okuma: 'KABUL' });
    expect(kararOku(S.karar({ ...x, dokunus: true }, 'RET'))).not.toBeNull();
    expect(S.karar(x, 'YENIDEN')).toBeNull();
    expect(S.onizlemeSorgusu(x)).toEqual({ a: '97150', b: '97420.5', dokunus: '0' });
    // Server `KabulRetOnizlemeSorgusuSemasi`: a · b `z.coerce.number()` (dize gelir), dokunus '0' | '1', üçü birlikte, `.strict()`.
    const sorgu = /export const KabulRetOnizlemeSorgusuSemasi = z\s*\.object\(\{([^\n]*)\}\)\s*\.strict\(\)/.exec(sema)![1];
    expect([...sorgu.matchAll(/(\w+): z\./g)].map(m => m[1])).toEqual(Object.keys(S.onizlemeSorgusu(x)));
    expect(sorgu).toMatch(/a: z\.coerce\.number\(\)/);
    expect(sorgu).toContain("dokunus: z.enum(['0', '1'])");
    expect(S.onizlemeSorgusu({ ...x, dokunus: true }).dokunus).toBe('1');
    expect(S.onizlemeSorgusu(null)).toEqual({});
    const v = JSON.parse(git(SERVER, 'tests/sk/train/vektorler/p17.json')!) as { redler: Array<{ id: string; j: { ok: boolean } }> };
    expect(v.redler.length).toBeGreaterThan(0);
    for (const r of v.redler) expect(r.j.ok).toBe(false);
  });
});

// ── T3 · söz ──────────────────────────────────────────────────────────────

describe('T3 söz', () => {
  it('P17 dosyalarının her anahtarı EN + TR katalogda; FIYATA_YAKIN eşiği MINGAP, bilinmeyen ret genel 400', () => {
    const anahtarlar = new Set<string>();
    for (const f of ['kalip/KalipKabulRet.tsx', 'kalip/kabulRet/sunum.ts', 'kalip/kabulRet/P17Parcalar.tsx']) {
      for (const m of fs.readFileSync(path.join(D, f), 'utf8').matchAll(/'(sk\.train\.[A-Za-z0-9_.]+)'/g)) if (!m[1].endsWith('.')) anahtarlar.add(m[1]);
    }
    for (const r of S.RET_NEDENLERI) anahtarlar.add(`sk.train.p17.ret.${r}`);
    for (const o of ['KABUL', 'RET']) anahtarlar.add(`sk.train.p17.okuma.${o}`);
    expect(anahtarlar.size).toBeGreaterThan(50);
    for (const k of anahtarlar) expect([k, k in EN, k in TR]).toEqual([k, true, true]);
    expect(retSatiri('FIYATA_YAKIN', 0.25)).toBe('Too close to the live price. Leave at least 0.25 ATR.');
    expect(retSatiri(null, 0.25)).toBe(EN['sk.train.p17.taslak.soru']);
    expect(retSatiri('·yeni·', 0.25)).toBe(EN['sk.train.hata.INVALID_DECISION']);
    expect(retSatiri('FIYATA_YAKIN', null)).toBe(EN['sk.train.hata.INVALID_DECISION']);
    expect(kilitSatiri('HAZIR_DEGIL', 119)).toContain('119');
    expect(kilitSatiri('HAZIR_DEGIL', undefined)).toContain('—');
    expect(kilitSatiri('·yeni·', 1)).toBe('—');
    dilde('tr');
    expect(retSatiri('FIYATA_YAKIN', 0.25)).toContain('0,25');
  });
});

// ── T4 · görünüm ──────────────────────────────────────────────────────────

const SIMDI = 1_762_480_000_000;
type Kayit = { turlar: unknown[]; sorgular: OnizlemeSorgusu[]; r: ReactTestRenderer.ReactTestRenderer };
const kur = async (hal: string, o: { okumaHatasi?: TrainHatasi | null; turAc?: () => Promise<TrainHatasi | null>; tr?: boolean; onizleme?: unknown; etkin?: boolean } = {}): Promise<Kayit> => {
  const v = vitrin();
  const h = v.haller[hal];
  const ders = dersCoz(o.tr ? v.dersTr : v.ders)!;
  const sefer = seferCoz(h.sefer)!;
  const turlar: unknown[] = [];
  const sorgular: OnizlemeSorgusu[] = [];
  const cevap = o.onizleme !== undefined ? o.onizleme : h.onizleme;
  const baglam: KalipBaglami = {
    ders, sefer, tur: sefer.turlar.at(-1) ?? null,
    turAc: async k => { turlar.push(k); return o.turAc ? o.turAc() : null; },
    kararVer: async () => null,
    okumaHatasi: o.okumaHatasi ?? null, yenidenSor: () => {}, etkin: o.etkin ?? true, gorunurDurum: sefer.turlar.at(-1)?.gorunurDurum ?? null, sunucuAcar: false,
    onizleme: (async (coz: (x: unknown) => unknown, sorgu?: OnizlemeSorgusu) => {
      sorgular.push(sorgu ?? {});
      if (cevap === null) return new Promise(() => {}); // vitrin «yükleniyor»: cevap henüz yok
      const x = coz(cevap);
      return x === null ? { hata: { tur: 'ulasilamadi' } } : { veri: x };
    }) as unknown as KalipBaglami['onizleme'],
  };
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<P17Govdesi baglam={baglam} vitrinTaslagi={h.taslak ?? undefined} />); });
  return { r, turlar, sorgular };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const yazi = (r: ReactTestRenderer.ReactTestRenderer, id: string): string => {
  const d = r.root.findAll(n => n.props.testID === id && (n.type as unknown) === 'Text')[0];
  const c = d.props.children;
  return Array.isArray(c) ? c.join('') : String(c);
};
const tus = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && n.props.basildi !== undefined)[0];
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => { await act(async () => { tus(r, id).props.basildi(); await Promise.resolve(); }); };
const sonGrafik = () => mockGrafik.p.at(-1) as { sembol: string; aralik: string; bantlar: Array<{ id: string; etiket: string | null; dolguOpakligi: number }>; cizgiler: Array<{ id: string; stil: string }> };

describe('T4 görünüm (iOS vitrin fikstürü)', () => {
  beforeEach(() => { jest.useFakeTimers({ now: SIMDI }); dilde('en'); mockGrafik.p = []; mockSoket.bagli = true; mockFx.length = 0; });
  afterEach(() => jest.useRealTimers());

  olcumlu(iosVar, 'iOS')('taslak kartı: sunucunun aralığı/tarafı/boyu · soru · tuşlar KABUL · RET · YENİDEN → gövde; taslak bandı; sorgu taslakla; sembol taban', async () => {
    const { r, turlar, sorgular } = await kur('taslak');
    expect(say(r, 'p17-taslak-karti')).toBe(1);
    expect(yazi(r, 'p17-taslak-aralik')).toBe(S.aralik(75149.11, 75358.35, 'en'));
    expect(yazi(r, 'p17-taslak-boy')).toContain('0.66');
    expect(yazi(r, 'p17-taslak-ret')).toBe(EN['sk.train.p17.taslak.soru']);
    expect(['p17-tus-KABUL', 'p17-tus-RET', 'p17-tus-YENIDEN'].map(i => tus(r, i).props.acik)).toEqual([true, true, true]);
    expect(sorgular[0]).toEqual({ a: '97150', b: '97420.5', dokunus: '0' });
    const g = sonGrafik();
    expect([g.sembol, g.aralik]).toEqual(['BTC', '1h']);
    expect(g.bantlar.find(b => b.id === 'taslak')).toMatchObject({ etiket: '?', dolguOpakligi: 0.22 });
    expect(yazi(r, 'p17-fiyat')).toBe('$76,318.70');
    expect(yazi(r, 'p17-atr')).toContain('$319');
    await bas(r, 'p17-tus-RET');
    expect(turlar).toEqual([{ cizim: { a: 97150, b: 97420.5, dokunus: false }, okuma: 'RET' }]);
    expect(say(r, 'p17-taslak-karti')).toBe(0); // kabul edildi: taslak düştü
    expect(sorgular.at(-1)).toEqual({});
    await act(async () => { r.unmount(); });
  });

  olcumlu(iosVar, 'iOS')('ret: ZIYARET_YOK sözü zarar rengiyle, KABUL/RET kapalı, YENİDEN açık ve yerel (istek yok)', async () => {
    const { r, turlar } = await kur('ret');
    expect(yazi(r, 'p17-taslak-ret')).toBe(EN['sk.train.p17.ret.ZIYARET_YOK']);
    expect(['p17-tus-KABUL', 'p17-tus-RET', 'p17-tus-YENIDEN'].map(i => tus(r, i).props.acik)).toEqual([false, false, true]);
    await bas(r, 'p17-tus-YENIDEN');
    expect([turlar.length, say(r, 'p17-taslak-karti'), say(r, 'p17-panel-bos') + say(r, 'p17-panel-kilit')]).toEqual([0, 0, 1]);
    await act(async () => { r.unmount(); });
  });

  olcumlu(iosVar, 'iOS')('kilit HAZIR_DEGIL · boş ipucu yuvası · bağlanıyor · çevrimdışı (önizleme OFFLINE / soket / okuma hatası) · kayıt bekleniyor', async () => {
    let k = await kur('hazir-degil');
    const km = (vitrin().haller['hazir-degil'].onizleme as { kilitMum: number }).kilitMum;
    expect(yazi(k.r, 'p17-panel-kilit')).toBe(EN['sk.train.p17.kilit.HAZIR_DEGIL'].replace('%@', String(km)));
    await act(async () => { k.r.unmount(); });
    k = await kur('bos');
    expect(metin(k.r)).toContain('3 OF 3');
    expect(say(k.r, 'p17-bos')).toBe(1);
    expect(metin(k.r)).toContain(EN['sk.train.p17.bolgeYok']);
    await act(async () => { k.r.unmount(); });
    k = await kur('yukleniyor');
    expect(say(k.r, 'p17-panel-baglaniyor')).toBe(1);
    await act(async () => { k.r.unmount(); });
    k = await kur('cevrimdisi');
    expect([say(k.r, 'p17-panel-cevrimdisi'), say(k.r, 'p17-kilit'), yazi(k.r, 'p17-fiyat')]).toEqual([1, 1, '—']);
    await act(async () => { k.r.unmount(); });
    k = await kur('bos');
    expect(yazi(k.r, 'p17-fiyat')).not.toBe('—');
    await act(async () => { k.r.unmount(); });
    mockSoket.bagli = false;
    k = await kur('bos');
    expect([say(k.r, 'p17-panel-cevrimdisi'), say(k.r, 'p17-kilit'), yazi(k.r, 'p17-fiyat')]).toEqual([1, 1, '—']);
    await act(async () => { k.r.unmount(); });
    mockSoket.bagli = true;
    k = await kur('bekliyor', { okumaHatasi: { tur: 'ulasilamadi' } });
    expect([say(k.r, 'p17-panel-cevrimdisi'), say(k.r, 'p17-izliyor')]).toEqual([1, 0]);
    await act(async () => { k.r.unmount(); });
    k = await kur('kayit');
    expect(say(k.r, 'p17-panel-kayit')).toBe(1);
    await act(async () => { k.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS')('bölge satırları + odak: bekleyen (uzaklık, kalan süre, kilit) · puanlanan (MUM, geri hareket, dönme eşiği çizgisi) · VOID', async () => {
    let k = await kur('bekliyor');
    expect([say(k.r, 'p17-bolge'), say(k.r, 'p17-izliyor'), say(k.r, 'p17-kalan')]).toEqual([1, 1, 1]);
    expect(say(k.r, 'p17-uzaklik')).toBe(1);
    expect(yazi(k.r, 'p17-uzaklik')).toMatch(/^\d\.\d\d ATR · \$[\d,]+$/);
    expect(metin(k.r)).toContain(EN['sk.train.p17.kilitAni']);
    await act(async () => { k.r.unmount(); });
    k = await kur('puanlaniyor');
    expect(say(k.r, 'p17-puan')).toBe(1);
    expect(yazi(k.r, 'p17-puan')).toMatch(/\d+ \/ 6|6/);
    expect(say(k.r, 'p17-geri')).toBe(1);
    expect(sonGrafik().cizgiler.some(c => c.id.endsWith('.esik') && c.stil === 'kesik')).toBe(true);
    await act(async () => { k.r.unmount(); });
    k = await kur('void');
    expect(say(k.r, 'p17-durum-void')).toBe(1);
    await act(async () => { k.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS')('olay: ilk okuma sessiz · yeni bölge olay değil · puanlanan → DÖNDÜ: tek win + tost doğru kuyruğuyla + vuruş · tekrar sessiz', async () => {
    const v = vitrin();
    const ders = dersCoz(v.ders)!;
    const s1 = seferCoz(v.haller.bekliyor.sefer)!;
    const s2 = seferCoz(v.haller.puanlaniyor.sefer)!;
    const yap = (sefer: Sefer): KalipBaglami => ({
      ders, sefer, tur: sefer.turlar.at(-1) ?? null, turAc: async () => null, kararVer: async () => null, okumaHatasi: null, yenidenSor: () => {},
      etkin: false, gorunurDurum: null, sunucuAcar: false, onizleme: (async () => new Promise(() => {})) as unknown as KalipBaglami['onizleme'],
    });
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P17Govdesi baglam={yap(s1)} />); });
    expect(mockFx).toEqual([]);
    // s1 → s2: kr-2 YENİ bölge (önceki okumada yok) → olay değil (P04 kuralı «bir kez», KARAR 143).
    await act(async () => { r.update(<P17Govdesi baglam={yap(s2)} />); });
    expect([mockFx, say(r, 'p17-vurus')]).toEqual([[], 0]);
    // s2 → s3: kr-2 puanlanan → DÖNDÜ, sunucu `dogru: true` + olay cümlesi yazdı → tek `win` + tost «… Your read was right.» + vuruş.
    const ham = JSON.parse(JSON.stringify(v.haller.puanlaniyor.sefer)) as { turlar: Array<{ gorunurDurum: { bolgeler: Array<Record<string, unknown>> } }> };
    Object.assign(ham.turlar[0].gorunurDurum.bolgeler[1], { st: 'held', resT: SIMDI - 1000, closes: 3, dogru: true });
    const s3 = seferCoz(ham)!;
    await act(async () => { r.update(<P17Govdesi baglam={yap(s3)} />); });
    expect(mockFx).toEqual(['win']);
    expect(say(r, 'p17-vurus')).toBe(1);
    const tost = r.root.findAll(n => n.props.testID === 'p17-toast' && n.props.icerik !== undefined)[0].props.icerik as { metin: string };
    expect(tost.metin.endsWith(` ${EN['sk.train.p17.olay.dogru']}`)).toBe(true);
    expect(say(r, 'p17-kuyruk')).toBe(1);
    // Aynı iz yeniden gelirse ses yok.
    await act(async () => { r.update(<P17Govdesi baglam={yap(seferCoz(JSON.parse(JSON.stringify(ham)))!)} />); });
    expect(mockFx).toEqual(['win']);
    await act(async () => { r.unmount(); });
  });

  olcumlu(iosVar, 'iOS')('kart reddi (FIYATA_YAKIN · P04 adıyla gelir): dersle P17 sözüne çevrilir, MINGAP eşiğiyle, zarar satırı', async () => {
    const { r } = await kur('taslak', { turAc: async () => ({ tur: 'bolgeReddi', neden: 'FIYATA_YAKIN' }) });
    await bas(r, 'p17-tus-KABUL');
    expect(metin(r)).toContain('Leave at least 0.25 ATR');
    expect(say(r, 'p17-taslak-karti')).toBe(1); // ret: taslak kalır
    await act(async () => { r.unmount(); });
  });

  olcumlu(iosVar, 'iOS')('4SA bakışı: grafik IV4, çizim kilitli (örtüsüz); 1SA dönüş', async () => {
    const { r } = await kur('bos');
    const s = r.root.findAll(n => n.props.testID === 'p17-aralik' && typeof n.props.sec === 'function')[0];
    await act(async () => { s.props.sec('4h'); });
    expect(sonGrafik().aralik).toBe('4h');
    const c = r.root.findAll(n => n.props.testID === 'p17-cizim' && n.props.accessibilityLabel !== undefined)[0];
    expect([c.props.accessibilityLabel, say(r, 'p17-kilit')]).toEqual([EN['sk.train.p17.kilit.OFFLINE'], 0]);
    await act(async () => { s.props.sec('1h'); });
    expect(sonGrafik().aralik).toBe('1h');
    await act(async () => { r.unmount(); });
  });

  olcumlu(iosVar, 'iOS')('etkin değilken önizleme sorulmaz; 15 sn ritim', async () => {
    let k = await kur('bos', { etkin: false });
    expect(k.sorgular).toEqual([]);
    await act(async () => { k.r.unmount(); });
    k = await kur('bos');
    expect(k.sorgular).toHaveLength(1);
    await act(async () => { jest.advanceTimersByTime(S.ONIZLEME_RITMI_MS); await Promise.resolve(); await Promise.resolve(); });
    expect(k.sorgular).toHaveLength(2);
    await act(async () => { k.r.unmount(); });
  });

  olcumlu(iosVar, 'iOS')('TR: taslak kartı + kilit + satırlar Türkçe (iOS dersTr)', async () => {
    dilde('tr');
    let k = await kur('taslak', { tr: true });
    expect(yazi(k.r, 'p17-taslak-boy')).toContain('0,66');
    expect(yazi(k.r, 'p17-taslak-aralik')).toContain('75.149');
    expect(metin(k.r)).toContain(TR['sk.train.p17.okuma.KABUL']);
    await act(async () => { k.r.unmount(); });
    k = await kur('bekliyor', { tr: true });
    expect(yazi(k.r, 'p17-uzaklik')).toMatch(/^\d,\d\d ATR · \$[\d.]+$/);
    await act(async () => { k.r.unmount(); });
  });

  const karne = async (hal: string, tr = false) => {
    const v = vitrin();
    const sefer = seferCoz(v.haller[hal].sefer)!;
    const ders = dersCoz(tr ? v.dersTr : v.ders)!;
    const k = (sefer.karne ?? sefer.araKarne) as Record<string, unknown>;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<P17Karnesi ders={ders} sefer={sefer} karne={k} />); });
    return { r, sefer, k };
  };
  olcumlu(iosVar, 'iOS')('karne: bitti (Daily Streak, kare 5 hazır) · ara (OPEN) · az (bekleme sözü) · süre · VOID', async () => {
    let x = await karne('karne-bitti');
    expect(say(x.r, 'p17-karne-satiri')).toBe(karneBolgeleri(x.sefer).length);
    // Kapanan turda sunucunun `sonuc.bolgeKayitlari`, görünür durum değil (iOS `SKKarne.p17Bolgeler`).
    expect(karneBolgeleri(x.sefer)).toEqual((x.sefer.turlar[0].sonuc as { bolgeKayitlari: unknown[] }).bolgeKayitlari);
    expect(karneBolgeleri({ turlar: [{ ...x.sefer.turlar[0], sonuc: null }] })).toEqual((x.sefer.turlar[0].gorunurDurum as { bolgeler: unknown[] }).bolgeler);
    const kayit1 = (x.sefer.turlar[0].sonuc as { bolgeKayitlari: unknown[] }).bolgeKayitlari.slice(0, 1);
    expect(karneBolgeleri({ turlar: [{ ...x.sefer.turlar[0], sonuc: { bolgeKayitlari: kayit1 } }] })).toEqual(kayit1);
    expect(yazi(x.r, 'p17-dogru-okuma')).toBe('3 / 5');
    expect(metin(x.r)).toContain('6 called · 5 scored · 3 right');
    await act(async () => { x.r.unmount(); });
    x = await karne('karne-ara');
    expect(x.r.root.findAll(n => n.props.testID === 'p17-kapanis' && n.props.metin !== undefined)[0].props.metin).toBe('OPEN');
    await act(async () => { x.r.unmount(); });
    x = await karne('karne-az');
    expect(metin(x.r)).toContain('Scored so far');
    await act(async () => { x.r.unmount(); });
    x = await karne('karne-sure');
    expect(x.r.root.findAll(n => n.props.testID === 'p17-kapanis' && n.props.metin !== undefined)[0].props.metin).toBe('EXPIRED');
    await act(async () => { x.r.unmount(); });
    x = await karne('karne-void');
    expect(x.r.root.findAll(n => n.props.testID === 'p17-kapanis' && n.props.metin !== undefined)[0].props.metin).toBe('VOID · NO DATA');
    await act(async () => { x.r.unmount(); });
    dilde('tr');
    x = await karne('karne-bitti', true);
    expect(metin(x.r)).toContain(TR['sk.train.p17.okumalarin']);
    await act(async () => { x.r.unmount(); });
  });
});

// ── T5 · doktrin ──────────────────────────────────────────────────────────

describe('T5 doktrin', () => {
  it('P17 dosyalarında istek yolu, yüzde çarpanı, literal renk, toUpperCase, ham SYM grafiğe yok', () => {
    for (const f of ['kalip/KalipKabulRet.tsx', 'kalip/kabulRet/sunum.ts', 'kalip/kabulRet/P17Parcalar.tsx']) {
      const src = fs.readFileSync(path.join(D, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|toUpperCase|#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(src)]).toEqual([f, false]);
    }
    const k = fs.readFileSync(path.join(D, 'kalip/KalipKabulRet.tsx'), 'utf8');
    expect(k).toMatch(/<TrainGrafigi sembol=\{kisaAd\(sembol\)\}/);
    expect((k.match(/<TrainGrafigi /g) ?? []).length).toBe(1);
    // Gövde ve sorgu TEK kurucudan.
    expect(k).toContain('S.karar(x, okuma)');
    expect(k).toContain('S.onizlemeSorgusu(taslakRef.current)');
    // P04'ün ortak dolguları tek evde.
    expect(fs.readFileSync(path.join(D, 'kalip/kabulRet/sunum.ts'), 'utf8')).toMatch(/import \{ DOLGU_BITEN, DOLGU_IZLENEN, DOLGU_TASLAK \} from '\.\.\/\.\.\/bolge\/sunum'/);
  });
});

// ── T6 · kayıt satırları ──────────────────────────────────────────────────

describe('T6 kayıt satırları', () => {
  olcumlu(iosVar, 'iOS')('kabul-ret kayıtlı (K3: oynanır değil); KALIP_KARNELERI.P17 bağlı, TrainKarne P17 bölümünü çizer', async () => {
    expect(KALIP_KAYDI['kabul-ret']).toBe(KalipKabulRet);
    expect(KALIP_KAYDI['kabul-ret']).not.toBe(KalipIskeleti);
    expect(KALIP_KARNELERI.P17).not.toBeNull();
    const v = vitrin();
    const sefer = seferCoz(v.haller['karne-bitti'].sefer)!;
    const ders = dersCoz(v.ders)! as DersDetay;
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => { r = ReactTestRenderer.create(<TrainKarne sefer={sefer} tur={sefer.turlar.at(-1) ?? null} ders={ders} />); });
    expect(say(r, 'p17-karne')).toBe(1);
    await act(async () => { r.unmount(); });
  });
});
