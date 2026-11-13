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
import { spawnSync, execFileSync } from 'child_process';
import { createHash } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));

import ReactTestRenderer, { act } from 'react-test-renderer';
import i18next from 'i18next';
import { kardesKaynak } from '../../../../../tools/jest/kardesDepo';
import * as S from '../likidite/sunum';
import * as K from '../likidite/karne';
import { onizlemeOku } from '../tipler/likidite';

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
const yakin = (a: number, b: number) => Math.abs(a - b) < 1e-9;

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
    expect(K.karneSatirlari({}, 'tr')).toEqual([]);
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

void React; void ReactTestRenderer; void act; void fs; void D;
