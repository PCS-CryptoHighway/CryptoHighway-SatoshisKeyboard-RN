/**
 * R-6 · P07 `likidite` (TRAIN-ESLIK dalga 1) — iOS `SKKalipLikidite` + `SKP07Parcalari` + `SKP07Karnesi` ikizine ve Server'a çivili.
 *   L1 tanıma saf katmanı = iOS `sk_p07_tanima_probe.swift` D1–D15 vakaları (elle aktarıldı; aktarılan probe ve iOS P07-SAF
 *      bloğu sha ile çivili — iOS değişirse kırmızı, yeniden aktar) + `sk_p07_tanima_fikstur.json` görünür durum çözümü.
 *   L2 tur defteri = iOS `sk_p07_karne_fikstur.json` (Server S-P07 kalıbının GERÇEK Binance defterleriyle çıktısı) pilotun
 *      kendi ekran metnine karşı EN (8 tur) + guard'ın TR beklentileri (python ile guard'dan okunur) + guard'ın satır içi vakaları.
 *   L3 Server: P07 `likidite`, sabitler (TUTAR · YENILEME_TUR_MS · KILIT_SN · MERDIVEN · KAYMA_TABAN).
 *   L4 görünüm · L5 kayıt · L6 doktrin.
 */
import React from 'react';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync, sinirliExecFileSync as execFileSync } from '../../../../../tools/jest/altSurec';
import { createHash } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));
const mockFx: string[] = [];
jest.mock('../../../fx/fx', () => ({
  fx: { his: (h: string) => { mockFx.push(`his:${h}`); }, eylem: () => undefined, sistem: () => undefined },
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../likidite/sunum';
import * as K from '../likidite/karne';
import { onizlemeOku } from '../tipler/likidite';
import { KalipLikidite } from '../kalip/KalipLikidite';
import { KALIP_KAYDI, KalipIskeleti, type KalipBaglami } from '../kalip/kayit';
import { dersOynanirMi, oynanirMi } from '../bicim';
import { KALIP_KARNELERI, kalipKarnesiVarMi } from '../karne/kalipKarnesi';
import { TrainKarne } from '../karne/TrainKarne';
import type { TrainHatasi } from '../servis';
import type { DersDetay, Sefer, Tur as TurDto } from '../tipler';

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
const sha12 = (s: string) => createHash('sha256').update(s, 'utf8').digest('hex').slice(0, 12);
const dilSec = (d: 'en' | 'tr') => { (i18next as { language: string }).language = d; };
type Ham = Record<string, unknown>;

const M = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10];
const B: S.Basamak[] = [[0.001, 0], [0.002, 0.07525749891599531], [0.005, 0.1747425010840047], [0.01, 0.25], [0.02, 0.3252574989159953],
  [0.05, 0.4247425010840047], [0.1, 0.5], [0.2, 0.5752574989159953], [0.5, 0.6747425010840047], [1, 0.75], [2, 0.8252574989159953],
  [5, 0.9247425010840047], [10, 1]].map(([yuzde, x]) => ({ yuzde, x }));

describe('L1 tanıma saf katmanı = iOS sk_p07_tanima_probe', () => {
  olcumlu(iosVar, 'iOS')(`aktarılan probe + iOS P07-SAF bloğu ref'tekiyle aynı (iOS ${IOS.ref})`, () => {
    const probe = git(IOS, 'tools/numbers/sk_p07_tanima_probe.swift')!;
    expect(sha12(probe)).toBe(PROBE_SHA);
    const saf = /\/\/ P07-SAF:BAS\n([\s\S]*?)\/\/ P07-SAF:SON/.exec(git(IOS, 'CryptoHighway/SK/Train/SKP07Parcalari.swift')!);
    expect(sha12(saf![1])).toBe(SAF_SHA);
  });
  it('D1–D3 yerleştirme · basamak x', () => {
    const v = (x: number, y: number, w: number, h: number) => S.yer(x, y, w, h);
    expect([v(0, 0, 100, 74), v(1, 1, 100, 74), v(0.5, 0.5, 100, 74), v(2, -1, 100, 74), v(NaN, Infinity, 100, 74)].map(p => [p.x, p.y]))
      .toEqual([[0, 74], [100, 4], [50, 39], [100, 74], [0, 74]]);
    expect(v(0, 1, 10, 2).y).toBe(2);
    expect([S.basamakX(0.1, B), S.basamakX(10, B), S.basamakX(0.3, B)]).toEqual([0.5, 1, null]);
  });
  it('D5 en yakın basamak', () => {
    expect([0.5, 0.53, 0.55, 0.13, 1.4, -0.2].map(o => S.enYakinBasamak(o, B))).toEqual([0.1, 0.1, 0.2, 0.005, 10, 0.001]);
    expect(S.enYakinBasamak(0.5, [{ yuzde: 1, x: 0.4 }, { yuzde: 2, x: 0.6 }])).toBe(1);
    expect([S.enYakinBasamak(0.5, []), S.enYakinBasamak(NaN, B)]).toEqual([null, null]);
  });
  it('D6 ▲▼ adımı · D7 tahmin hanesi', () => {
    expect([S.adim(null, 1, M), S.adim(null, -1, M), S.adim(0.1, 1, M), S.adim(0.1, -1, M), S.adim(10, 1, M), S.adim(0.001, -1, M), S.adim(0.3, 1, M),
      S.adim(null, 1, [1, 2, 3, 4]), S.adim(0.1, 0, M)]).toEqual([0.1, 0.1, 0.2, 0.05, 10, 0.001, 0.1, 3, null]);
    expect([0.005, 0.01, 0.05, 0.1, 0.5, 1, 10].map(S.tahminHanesi)).toEqual([3, 2, 2, 1, 1, 0, 0]);
  });
  it('D8 LOCK kapısı · D9 kilit gövdesi', () => {
    const sira = ['QUICKUSDT', 'BTCUSDT', 'ATOMUSDT'];
    const tam = { QUICKUSDT: 0.5, BTCUSDT: 0.001, ATOMUSDT: 0.05 };
    const hepsi = new Set(sira);
    expect([
      S.bekleme(sira, tam, hepsi, M), S.bekleme(sira, tam, new Set(['QUICKUSDT', 'ATOMUSDT']), M), S.bekleme(sira, {}, new Set(), M),
      S.bekleme(sira, { QUICKUSDT: 0.5, BTCUSDT: 0.001 }, hepsi, M), S.bekleme(sira, { ...tam, ATOMUSDT: 0.03 }, hepsi, M), S.bekleme([], {}, new Set(), M),
    ]).toEqual([null, 'cevrimdisi', 'cevrimdisi', 'eksikTahmin', 'eksikTahmin', 'cevrimdisi']);
    expect(S.kilitGovdesi(sira, tam, M)).toEqual(tam);
    expect([S.kilitGovdesi(sira, { QUICKUSDT: 0.5 }, M), S.kilitGovdesi(sira, { ...tam, BTCUSDT: 0.003 }, M), S.kilitGovdesi([], {}, M)]).toEqual([null, null, null]);
  });
  it('D10 sayaç · D13 yerel hedef · D14 defter canlı · D15 eksen etiket seçimi', () => {
    expect([3000, 2001, 2000, 1, 0, -4000, NaN].map(S.sayacEvresi)).toEqual([
      { tur: 'sayiyor', n: 3 }, { tur: 'sayiyor', n: 3 }, { tur: 'sayiyor', n: 2 }, { tur: 'sayiyor', n: 1 }, { tur: 'okunuyor' }, { tur: 'okunuyor' }, { tur: 'okunuyor' }]);
    expect(S.DOLUM_YOKLAMA_SINIRI).toBe(15);
    expect(S.yerelHedefMs(1_000_000, 3)).toBe(1_003_000);
    expect(S.sayacEvresi(S.yerelHedefMs(5, 0) - 5)).toEqual({ tur: 'okunuyor' });
    expect([S.defterCanli(new Set(['A', 'B', 'C']), ['A', 'B', 'C']), S.defterCanli(new Set(['A', 'C']), ['A', 'B', 'C']), S.defterCanli(new Set(), [])]).toEqual([true, false, false]);
    expect([S.eksenEtiketSecimi(3, 110, 160), S.eksenEtiketSecimi(3, 300, 160), S.eksenEtiketSecimi(3, 160, 160), S.eksenEtiketSecimi(2, 50, 160), S.eksenEtiketSecimi(0, 50, 160)])
      .toEqual([[0, 2], [0, 1, 2], [0, 1, 2], [0, 1], []]);
  });
  it('eksen etiketi EN `.01 · .1 · 1%` · TR `%0,01 · %0,1 · %1` (pilot mini())', () => {
    expect([S.eksenEtiketi(0.01, false, 'en'), S.eksenEtiketi(0.1, false, 'en'), S.eksenEtiketi(1, true, 'en')]).toEqual(['.01', '.1', '1%']);
    expect([S.eksenEtiketi(0.01, false, 'tr'), S.eksenEtiketi(0.1, false, 'tr'), S.eksenEtiketi(1, true, 'tr')]).toEqual(['%0,01', '%0,1', '%1']);
  });
  olcumlu(iosVar, 'iOS')('D11 görünür durum + D12 önizleme (iOS fikstürü, üretilmiş okuyucu)', () => {
    const f = JSON.parse(git(IOS, 'tools/numbers/sk_p07_tanima_fikstur.json')!) as Record<string, Ham>;
    const t = S.gorunurOku(f.tahmin)!;
    expect([t.sira, t.asama, t.tahminler, t.kilitMs, t.dolumEnErkenMs, t.merdiven]).toEqual([['QUICKUSDT', 'BTCUSDT', 'ATOMUSDT'], 'tahmin', null, null, null, M]);
    const d = S.gorunurOku(f.dolum)!;
    expect([d.asama, d.sira, d.tahminler, d.kilitMs, d.dolumEnErkenMs]).toEqual(['dolum-bekliyor', ['ATOMUSDT', 'QUICKUSDT', 'BTCUSDT'], { ATOMUSDT: 0.05, QUICKUSDT: 0.5, BTCUSDT: 0.001 }, 1_761_800_000_000, 1_761_800_003_000]);
    expect(['bozuk_cift', 'bozuk_asama', 'bozuk_merdiven', 'bozuk_tahmin'].map(k => S.gorunurOku(f[k]))).toEqual([null, null, null, null]);
    expect(S.gorunurOku(null)).toBeNull();
    const tn = S.gorunurOku(f.tahmin_null)!;
    expect([tn.asama, tn.sira, tn.tahminler]).toEqual(['tahmin', ['BTCUSDT', 'QUICKUSDT', 'ATOMUSDT'], null]);
    const o = onizlemeOku(f.onizleme)!;
    expect([o.olcek.tutarY, o.olcek.basamaklar.length, o.olcek.etiketler.map(e => e.yuzde), o.olcek.basamaklar.map(b => b.yuzde)]).toEqual([0.5, 13, [0.01, 0.1, 1], M]);
    expect(o.pariteler.map(p => p.sembol)).toEqual(['BTCUSDT', 'QUICKUSDT', 'ATOMUSDT']);
    expect([o.pariteler[1].defter, o.pariteler[1].defterYok, o.pariteler[2].hacim === null, o.pariteler[2].defter !== null]).toEqual([null, 'OFFLINE', true, true]);
    expect(o.pariteler[0].defter!.cizgi.every(n => n.x >= 0 && n.x <= 1 && n.y >= 0 && n.y <= 1)).toBe(true);
    expect(o.pariteler[0].hacim!.hacimUsd).toBe(1_843_000_000);
    expect(onizlemeOku(f.onizleme_bozuk)).toBeNull();
    const dv = new Set(o.pariteler.filter(p => p.defter).map(p => p.sembol));
    expect(S.bekleme(o.pariteler.map(p => p.sembol), { QUICKUSDT: 0.5, BTCUSDT: 0.001, ATOMUSDT: 0.05 }, dv, M)).toBe('cevrimdisi');
  });
  it('kurulum: üç sabit okunur, biri yoksa null', () => {
    expect(S.kurulum({ TUTAR: { deger: 10000 }, YENILEME_TUR_MS: { deger: 3000 }, KILIT_SN: { deger: 3 } })).toEqual({ tutar: 10000, yenilemeMs: 3000, kilitSn: 3 });
    expect([S.kurulum({ TUTAR: { deger: 10000 }, KILIT_SN: { deger: 3 } }), S.kurulum({ TUTAR: { deger: 0 }, YENILEME_TUR_MS: { deger: 3000 }, KILIT_SN: { deger: 3 } })]).toEqual([null, null]);
  });
});

// ── L2 tur defteri ────────────────────────────────────────────────────────

type Tur = { ad: string; sira: number; sembol: string; sonuc: Ham; beklenen?: { puanlar: Record<string, number>; puanMetni: string; sira: boolean; ekran: Record<string, Record<string, string>> } };
const karneFikstur = () => JSON.parse(git(IOS, 'tools/numbers/sk_p07_karne_fikstur.json')!) as { sabitler: Ham; turlar: Tur[]; karne: Ham };
const guardVerisi = () => {
  const g = git(IOS, 'tools/numbers/sk_p07_karne_guard.py')!;
  const i = g.indexOf('PILOT_SATIRLARI = ');
  const j = g.indexOf('# Cümle değer türü vektörleri');
  const py = `${g.slice(i, j)}\nimport json\nprint(json.dumps({"satirlar": PILOT_SATIRLARI, "tr": TR_TUR1, "trOzet": TR_OZET1}, ensure_ascii=False))`;
  return JSON.parse(execFileSync('python3', ['-I', '-c', py], { encoding: 'utf8' })) as { satirlar: string[]; tr: Record<string, string[]>; trOzet: [string, string][] };
};
/** iOS guard `pilot()` kuralı: pilot glifleri × / − → x / -, 4+ haneli çarpan gruplanır. */
const pilot = (s: string) => s.replace(/×/g, 'x').replace(/−/g, '-').replace(/\d{4,}(?=x)/g, m => Number(m).toLocaleString('en-US'));
const metni = (r: { deger: { metin: string }[] }) => r.deger.map(p => p.metin).join('');

describe('L2 tur defteri = Server S-P07 gerçek çıktısı → pilotun ekranı', () => {
  afterEach(() => dilSec('en'));
  const defter = (f: ReturnType<typeof karneFikstur>, t: Tur, d: 'en' | 'tr') => {
    dilSec(d);
    const s = f.sabitler;
    return K.turDefteri(t.sonuc, { sira: t.sira, sembol: t.sembol, hedefTur: s.TUR as number, seferPuanlari: [t.sonuc.puan as number], kaymaTaban: s.KAYMA_TABAN as number,
      kilitSn: s.KILIT_SN as number, merdiven: K.merdivenOku(s.MERDIVEN), utc: true }, d)!;
  };
  olcumlu(iosVar, 'iOS')('K1 EN: 9 tur, 8\'i pilot ekranlı — kart kart sıra · SPREAD · PTS + rol · altı satır · ROUND SCORE · ORDER', () => {
    const f = karneFikstur();
    const g = guardVerisi();
    expect(f.turlar.length).toBe(9);
    const pilotlu = f.turlar.filter(t => t.beklenen);
    expect(pilotlu.length).toBe(8);
    for (const t of f.turlar) expect([t.ad, defter(f, t, 'en') !== null]).toEqual([t.ad, true]);
    const al: unknown[] = [];
    const ist: unknown[] = [];
    const esit = (ad: string, w: unknown, v: unknown) => { ist.push([ad, w]); al.push([ad, v]); };
    for (const t of pilotlu) {
      const b = t.beklenen!;
      const d = defter(f, t, 'en');
      esit(`${t.ad} sıra`, t.sembol.split(','), d.pariteler.map(p => p.sembol));
      for (const p of d.pariteler) {
        const e = b.ekran[p.sembol];
        const n = b.puanlar[p.sembol];
        esit(`${t.ad} ${p.sembol} SPREAD`, pilot(e.makas), p.makas);
        esit(`${t.ad} ${p.sembol} PTS`, n === 1 ? `${n} PT` : `${n} PTS`, p.puan.metin);
        esit(`${t.ad} ${p.sembol} PTS rol`, n >= 85 ? 'veri' : n >= 50 ? 'vurgu' : 'zarar', p.puan.rol);
        g.satirlar.forEach((etiket, i) => {
          esit(`${t.ad} ${p.sembol} ${etiket} etiket`, etiket, p.satirlar[i]?.etiket);
          esit(`${t.ad} ${p.sembol} ${etiket}`, pilot(e[etiket]), p.satirlar[i] && metni(p.satirlar[i]));
        });
      }
      esit(`${t.ad} ROUND SCORE`, b.puanMetni, metni(d.ozet[0]));
      esit(`${t.ad} ORDER`, b.sira ? 'right' : 'wrong', metni(d.ozet[1]));
    }
    expect(al).toEqual(ist);
  });
  olcumlu(iosVar, 'iOS')('K2 TR tur 1 (guard TR_TUR1 · TR_OZET1) · başlık/dolum/kilit/tamam EN+TR · iz ölçeği · roller · defter bitti · TOTAL SCORE', () => {
    const f = karneFikstur();
    const g = guardVerisi();
    const tr = defter(f, f.turlar[0], 'tr');
    for (const p of tr.pariteler.filter(x => x.sembol in g.tr)) expect([p.sembol, p.makas, p.puan.metin, ...p.satirlar.map(metni)]).toEqual([p.sembol, ...g.tr[p.sembol]]);
    expect(tr.ozet.map(r => [r.etiket, metni(r)])).toEqual(g.trOzet);
    const en = defter(f, f.turlar[0], 'en');
    expect([en.baslik, en.dolum, en.kilit, en.tamam]).toEqual(['Round 1 · fill', 'FILLED 23:01:09', 'Guesses 23:01:04 · fill from the book 3 s later', 'ROUND 1/3 DONE']);
    expect([tr.baslik, tr.dolum, tr.kilit, tr.tamam]).toEqual(['Tur 1 · dolum', 'DOLUM 23:01:09', 'Tahmin 23:01:04 · dolum 3 sn sonraki emir defterinden', 'TUR 1/3 TAMAM']);
    expect(en.olcek.map(o => [o.metin, Math.round(o.konum * 1e6) / 1e6])).toEqual([['.01', 0.25], ['.1', 0.5], ['1%', 0.75]]);
    expect(tr.olcek.map(o => o.metin)).toEqual(['%0,01', '%0,1', '%1']);
    const btc = en.pariteler.find(p => p.sembol === 'BTCUSDT')!;
    expect([btc.iz!.tahmin, btc.iz!.gercek].map(x => Math.round(x * 1e6) / 1e6)).toEqual([0, 0]);
    expect([btc.satirlar[0].deger.map(p => p.rol), btc.satirlar[4].deger.map(p => p.rol)]).toEqual([['vurgu', 'metin', 'zarar'], ['metin', 'veri']]);
    const son = f.turlar[f.turlar.length - 1];
    const bitti = new Set((son.sonuc.semboller as { sym: string; out: boolean }[]).filter(x => x.out).map(x => x.sym));
    expect(bitti).toEqual(new Set(['ATOMUSDT', 'QUICKUSDT']));
    for (const d of ['en', 'tr'] as const) {
      for (const p of defter(f, son, d).pariteler.filter(x => bitti.has(x.sembol))) {
        expect(metni(p.satirlar[0])).toMatch(/→ ≥-/);
        expect(metni(p.satirlar[2]).endsWith(d === 'en' ? ' · BOOK OUT' : ' · EMİR DEFTERİ BİTTİ')).toBe(true);
        expect([metni(p.satirlar[5]), p.satirlar[2].deger.map(x => x.rol)]).toEqual(['—', ['zarar']]);
      }
    }
    expect(metni(defter(f, son, 'en').pariteler.find(p => p.sembol === 'ATOMUSDT')!.satirlar[3])).toBe('$109,634 · $427 · $110,061');
    dilSec('en');
    expect(K.karneSatirlari(f.karne, 'en').map(r => [r.etiket, metni(r)])).toEqual([['TOTAL SCORE', '506/900']]);
    dilSec('tr');
    expect(K.karneSatirlari(f.karne, 'tr').map(r => [r.etiket, metni(r)])).toEqual([['TOPLAM PUAN', '506/900']]);
    expect([K.karneSatirlari({}, 'tr'), K.karneSatirlari({ puanToplam: 506 }, 'tr'), K.karneSatirlari({ puanTavani: 900 }, 'tr')]).toEqual([[], [], []]);
  });
  olcumlu(iosVar, 'iOS')('K3 aktarılan guard satır içi bloğu ve iOS karne P07-SAF bloğu ref\'tekiyle aynı', () => {
    const g = git(IOS, 'tools/numbers/sk_p07_karne_guard.py')!;
    expect(sha12(g.slice(g.indexOf('def davranis('), g.indexOf('def cagri(')))).toBe(KARNE_GUARD_SHA);
    const saf = /\/\/ P07-SAF:BAS\n([\s\S]*?)\/\/ P07-SAF:SON/.exec(git(IOS, 'CryptoHighway/SK/Train/SKP07Karnesi.swift')!);
    expect(sha12(saf![1])).toBe(KARNE_SAF_SHA);
  });
});

describe('L3 Server', () => {
  olcumlu(serverVar, 'Server')('P07 likidite; sabitler', () => {
    const d = JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p07.json')!) as { kalip: string; sabitler: Record<string, { deger: unknown }> };
    expect(d.kalip).toBe('likidite');
    for (const a of ['TUTAR', 'YENILEME_TUR_MS', 'KILIT_SN', 'MERDIVEN', 'KAYMA_TABAN', 'TUR']) expect([a, a in d.sabitler]).toEqual([a, true]);
    expect(S.kurulum(d.sabitler)).not.toBeNull();
    expect(K.merdivenOku(d.sabitler.MERDIVEN.deger)).toEqual(M);
  });
});

// sha çivileri (iOS 1731cd52'de ölçüldü)
const PROBE_SHA = '1eeb9c93a75e';
const SAF_SHA = 'a3a5203e73c2';
const KARNE_GUARD_SHA = '21e14bef557d';
const KARNE_SAF_SHA = '2de25a5fe117';

// ── L4 görünüm ───────────────────────────────────────────────────────────

const turOf = (o: Partial<TurDto> = {}): TurDto => ({
  id: 't1', sira: 1, kalip: 'likidite', durum: 'BEKLIYOR', sembol: 'BTCUSDT,QUICKUSDT,ATOMUSDT', aralik: '', acilisMumMs: null, kapanisMumMs: null,
  karar: {}, sonuc: null, netP1x: null, ucretP1x: 0, oyuncuKarari: true,
  kararAni: null, kapatan: null, sinyalId: null, olusturuldu: '2026-10-01T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null, ...o,
});
const seferOf = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P07', durum: 'ACIK', baslangicP1x: 0, bakiyeP1x: 0, hedefTur: 3, bitenTur: 0, acildi: '2026-10-01T09:00:00.000Z', bitti: null,
  turlar: [], karne: null, siradakiTur: null, p03Izleme: null, ...o,
});
const sunucuSabitleri = (): DersDetay['sabitler'] => (JSON.parse(git(SERVER, 'src/content/sk/train/dersler/p07.json')!) as { sabitler: DersDetay['sabitler'] }).sabitler;
const dersOf = (sabitler: DersDetay['sabitler'], id = 'P07'): DersDetay => ({ id, kalip: 'likidite', sabitler, sonucCumleleri: {} } as unknown as DersDetay);
const tanimaFikstur = () => JSON.parse(git(IOS, 'tools/numbers/sk_p07_tanima_fikstur.json')!) as Record<string, Ham>;
const acik: ReactTestRenderer.ReactTestRenderer[] = [];
const kur = async (o: { tur: TurDto | null; sefer?: Sefer; ders?: DersDetay; onizleme?: unknown; kararVer?: () => Promise<TrainHatasi | null> }) => {
  const kayit = { turAc: [] as unknown[], karar: [] as Array<[string, unknown]>, sor: 0 };
  const baglam: KalipBaglami = {
    ders: o.ders ?? dersOf(sunucuSabitleri()), sefer: o.sefer ?? seferOf(), tur: o.tur,
    turAc: async k => { kayit.turAc.push(k); return null; },
    kararVer: async (id, k) => { kayit.karar.push([id, k]); return o.kararVer ? o.kararVer() : null; },
    okumaHatasi: null, yenidenSor: () => { kayit.sor += 1; }, etkin: true, gorunurDurum: null, sunucuAcar: false,
    onizleme: (async (coz: (v: unknown) => unknown) => {
      const v = o.onizleme === undefined ? null : coz(o.onizleme);
      return v ? { veri: v } : { hata: { tur: 'bulunamadi' } };
    }) as unknown as KalipBaglami['onizleme'],
  };
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<KalipLikidite baglam={baglam} />); });
  await act(async () => { await Promise.resolve(); });
  acik.push(r);
  return { r, kayit };
};
const metin = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const say = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(n => n.props.testID === id && typeof n.type === 'string').length;
const bas = async (r: ReactTestRenderer.ReactTestRenderer, id: string) => {
  const n = r.root.findAll(x => x.props.testID === id && (typeof x.props.onPressIn === 'function' || typeof x.props.onPress === 'function'))[0];
  await act(async () => { (n.props.onPressIn ?? n.props.onPress)(); await Promise.resolve(); await Promise.resolve(); });
};
const tusAcik = (r: ReactTestRenderer.ReactTestRenderer, id: string) => r.root.findAll(x => x.props.testID === id && typeof x.props.onPressIn === 'function')[0]?.props.disabled !== true;
const EN = JSON.parse(fs.readFileSync(path.join(D, 'dil/en.json'), 'utf8')) as Record<string, string>;
const TR = JSON.parse(fs.readFileSync(path.join(D, 'dil/tr.json'), 'utf8')) as Record<string, string>;

describe('L4 görünüm', () => {
  beforeEach(() => { dilSec('en'); mockFx.length = 0; });
  afterEach(() => { act(() => { while (acik.length) acik.pop()!.unmount(); }); dilSec('en'); });
  const hazir = iosVar && serverVar;

  olcumlu(serverVar, 'Server')('tur yok → başlık + PLAY ROUND → turAc({}); VOID → tek satır + NEXT ROUND; sabit eksik → iskelet', async () => {
    const yok = await kur({ tur: null });
    expect(metin(yok.r)).toContain('Sell 10,000 in each');
    expect(metin(yok.r)).toContain(EN['sk.train.p07.oyna']);
    await bas(yok.r, 'p07-oyna');
    expect(yok.kayit.turAc).toEqual([{}]);
    const v = await kur({ tur: turOf({ durum: 'VOID' }) });
    expect([say(v.r, 'p07-void'), metin(v.r).includes(EN['sk.train.p07.sonraki'])]).toEqual([1, true]);
    const isk = await kur({ tur: null, ders: dersOf({} as DersDetay['sabitler']) });
    expect(say(isk.r, 'train-kalip-iskelet')).toBe(1);
  });

  olcumlu(hazir, 'iOS/Server')('tanıma: sütunlar `sira`dan · defteri gelmeyen parite OFFLINE → LOCK bekler + sebep satırı', async () => {
    const f = tanimaFikstur();
    const { r } = await kur({ tur: turOf({ gorunurDurum: f.tahmin }), onizleme: f.onizleme });
    const sutunlar = r.root.findAll(n => typeof n.type === 'string' && typeof n.props.testID === 'string' && n.props.testID.startsWith('p07-sutun-')).map(n => n.props.testID);
    expect(sutunlar).toEqual(['p07-sutun-QUICKUSDT', 'p07-sutun-BTCUSDT', 'p07-sutun-ATOMUSDT']);
    expect(say(r, 'p07-merdiven-offline')).toBe(1);
    expect(say(r, 'p07-cevrimdisi')).toBe(1);
    expect(tusAcik(r, 'p07-kilitle')).toBe(false);
    expect(metin(r)).toContain('$1.8B');
  });

  olcumlu(hazir, 'iOS/Server')('tanıma: üç defter canlı → «SET 3 GUESSES» → ▲ orta basamak (-0.1%) ×3 → LOCK & SELL → karar {tahminler}', async () => {
    const f = tanimaFikstur();
    const o = JSON.parse(JSON.stringify(f.onizleme)) as { pariteler: Array<{ defter: unknown }> };
    o.pariteler[1].defter = o.pariteler[0].defter;
    const { r, kayit } = await kur({ tur: turOf({ gorunurDurum: f.tahmin }), onizleme: o });
    expect(say(r, 'p07-cevrimdisi')).toBe(0);
    expect(metin(r)).toContain('SET 3 GUESSES');
    expect(tusAcik(r, 'p07-kilitle')).toBe(false);
    for (const s of ['QUICKUSDT', 'BTCUSDT', 'ATOMUSDT']) await bas(r, `p07-adim-${s}-yukari`);
    expect(r.root.findAll(n => n.props.testID === 'p07-tahmin-BTCUSDT' && typeof n.type === 'string')[0].props.children).toBe('-0.1%');
    expect(mockFx).toEqual(['his:light', 'his:light', 'his:light']);
    await bas(r, 'p07-adim-BTCUSDT-asagi');
    expect(metin(r)).toContain(EN['sk.train.p07.kilitle']);
    await bas(r, 'p07-kilitle');
    expect(kayit.karar).toEqual([['t1', { tahminler: { QUICKUSDT: 0.1, BTCUSDT: 0.05, ATOMUSDT: 0.1 } }]]);
  });

  olcumlu(hazir, 'iOS/Server')('kilit sonrası: tahminler sunucunun · SELLING… · sayaç sunucunun dolum anına; 0\'da READING THE BOOK… · dolum yoklaması', async () => {
    jest.useFakeTimers();
    try {
      const f = tanimaFikstur();
      const g = { ...f.dolum, dolumEnErkenMs: Date.now() + 2500 };
      const { r, kayit } = await kur({ tur: turOf({ durum: 'ACIK', gorunurDurum: g }), onizleme: f.onizleme });
      expect(metin(r)).toContain(EN['sk.train.p07.satiliyor']);
      expect(r.root.findAll(n => n.props.testID === 'p07-tahmin-QUICKUSDT' && typeof n.type === 'string')[0].props.children).toBe('-0.5%');
      expect(r.root.findAll(n => n.props.testID === 'p07-sayac-n' && typeof n.type === 'string')[0].props.children).toBe('3');
      await act(async () => { jest.advanceTimersByTime(3000); });
      expect(say(r, 'p07-okunuyor')).toBe(1);
      expect(kayit.sor).toBe(3);
      await act(async () => { jest.advanceTimersByTime(30_000); });
      expect(kayit.sor).toBe(S.DOLUM_YOKLAMA_SINIRI);
    } finally {
      act(() => { while (acik.length) acik.pop()!.unmount(); });
      jest.useRealTimers();
    }
  });

  olcumlu(hazir, 'iOS/Server')('TR baytı: başlık · LOCK · sebep satırı katalogdan', async () => {
    dilSec('tr');
    const f = tanimaFikstur();
    const { r } = await kur({ tur: turOf({ gorunurDurum: f.tahmin }), onizleme: f.onizleme });
    const m = metin(r);
    expect(m).toContain('Her birinde 10.000 sat');
    expect(m).toContain(TR['sk.train.p07.cevrimdisi']);
    expect(m).toContain(TR['sk.train.p07.kilitle']);
  });

  olcumlu(hazir, 'iOS/Server')('karne: kapanan P07 turu tur bölümünde kare 3/4 + TOTAL SCORE bölümü (KALIP_KARNELERI.P07)', async () => {
    const kf = karneFikstur();
    const t0 = kf.turlar[0];
    const tur = turOf({ durum: 'KAPANDI', sira: t0.sira, sembol: t0.sembol, sonuc: t0.sonuc as never, netP1x: -5220, ucretP1x: 2998 });
    // CAMPAIGN: yalnız KAPANAN turların puanları, sıra numarasıyla (açık turun puanı girmez).
    const ikinci = turOf({ id: 't2', durum: 'KAPANDI', sira: 2, sonuc: { puan: 150 } as never, netP1x: 0 });
    const acikTur = turOf({ id: 't3', durum: 'ACIK', sira: 3, sonuc: { puan: 999 } as never });
    let r!: ReactTestRenderer.ReactTestRenderer;
    await act(async () => {
      r = ReactTestRenderer.create(<TrainKarne sefer={seferOf({ durum: 'BITTI', turlar: [acikTur, ikinci, tur], karne: kf.karne as never })} tur={tur}
        ders={{ id: 'P07', kalip: 'likidite', sonucCumleleri: {}, sabitler: { ...sunucuSabitleri() } }} />);
    });
    acik.push(r);
    expect([say(r, 'p07-tur-defteri'), say(r, 'p07-parite-karti'), say(r, 'p07-iz'), say(r, 'p07-karne')]).toEqual([1, 3, 3, 1]);
    const m = metin(r);
    for (const x of ['Round 1 · fill', 'SPREAD 0.059%', '100 PTS', 'ROUND 1/3 DONE', 'TOTAL SCORE', '506/900', 'Guess vs book', '281 · 150']) expect([x, m.includes(x)]).toEqual([x, true]);
    expect(m.includes('999')).toBe(false);
    expect(kalipKarnesiVarMi('P07')).toBe(true);
  });
});

describe('L5 kayıt satırları', () => {
  it('likidite kayıtlı ve oynanır; P07 karne bölümü bağlı', () => {
    expect(KALIP_KAYDI.likidite).toBe(KalipLikidite);
    expect(KALIP_KAYDI.likidite).not.toBe(KalipIskeleti);
    expect([oynanirMi('likidite'), dersOynanirMi({ id: 'P07', kalip: 'likidite', sabitler: {} })]).toEqual([true, true]);
    expect(KALIP_KARNELERI.P07).not.toBeNull();
  });
});

describe('L6 doktrin', () => {
  it('P07 dosyalarında istek yolu, yüzde çarpanı, toUpperCase, literal renk yok', () => {
    for (const f of ['kalip/KalipLikidite.tsx', 'kalip/DefterMerdiveni.tsx', 'likidite/sunum.ts', 'likidite/karne.ts']) {
      const src = fs.readFileSync(path.join(D, f), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      expect([f, /\/sk\/train|\/onizleme|apiClient|\* ?100\b|\/ ?100\b|toUpperCase|#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(src)]).toEqual([f, false]);
    }
  });
});
