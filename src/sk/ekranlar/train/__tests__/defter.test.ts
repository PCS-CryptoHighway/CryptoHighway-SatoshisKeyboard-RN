/**
 * R-C · defterin saf sunumu iOS `SKDefterSunum`un eşi, iOS fikstürüne çivili.
 *   D1 `tools/numbers/sk_defter_sunum_534_fikstur.json` @ SK_IOS_REF: her vaka (Server biçimli tur → beklenen parça
 *      tablosu, EN + TR) parça parça aynı: metin · rol · rozet · sayısal
 *   D2 tablolar: para gösteren kalıplar iOS `paraliMi` gövdesiyle eşit · durum rol tablosu
 *   D3 kanıt satırları (iOS SKDolumSatiri · SKFundingSatiri) EN + TR
 *   D4 tek ev: `TrainDefter.tsx` yalnız çizer (katalog anahtarı yalnız başlık + boş satır, sayı biçimi yok, literal renk yok);
 *      `bilesen.tsx`te defter kopyası yok
 */
import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { kardesKaynak, kosullu } from '../../../../../tools/jest/kardesDepo';

jest.mock('i18next', () => ({ language: 'en' }));
const mockI18n: { language: string } = require('i18next');

import {
  defterTuru, dersSureleri, dolumSatiri, durumRolu, fundingSatirlari, kotasyonMu, paraliMi, defterGosterilirMi, turEtiketi,
  type DefterSatiri,
} from '../defter/sunum';
import { TRAIN_KALIPLARI } from '../tipler';

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string): string | null => {
  const r = spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const dilSec = (d: 'en' | 'tr') => { mockI18n.language = d; };
afterAll(() => dilSec('en'));

type Parca = { m: string; r: string; b?: 'rozet'; n?: true };
type Beklenen = { sol: Parca[]; sag: Parca[] } | { etiket: string; deger: string; rol: string };
type Vaka = {
  ad: string;
  dil: 'en' | 'tr';
  turSuresiMs?: number;
  kararSuresiMs?: number;
  secimYazili?: boolean;
  tur: { sira: number; sembol: string; aralik: string; durum: string; kalip: string; netP1x: number | null; ucretP1x?: number; karar: Record<string, unknown>; sonuc: Record<string, unknown> | null };
  beklenen: Beklenen[];
};
const p = (x: { metin: string; rol: string; rozet?: true; sayisal?: true }): Parca => ({
  m: x.metin, r: x.rol, ...(x.rozet ? { b: 'rozet' as const } : {}), ...(x.sayisal ? { n: true as const } : {}),
});
const fiksturBicimi = (satirlar: DefterSatiri[]): Beklenen[] =>
  satirlar.map(s => (kotasyonMu(s) ? { etiket: s.etiket, deger: s.deger, rol: s.rol } : { sol: s.sol.map(p), sag: s.sag.map(p) }));

describe('D1 iOS defter fikstürü, parça parça', () => {
  kosullu(iosVar, 'IOS')(`her vaka EN + TR (iOS ${IOS.ref})`, () => {
    const ham = iosOku('tools/numbers/sk_defter_sunum_534_fikstur.json');
    expect(ham).not.toBeNull();
    const vakalar = (JSON.parse(ham as string) as { turlar: Vaka[] }).turlar;
    expect(vakalar.length).toBeGreaterThanOrEqual(40);
    expect(new Set(vakalar.map(v => v.dil))).toEqual(new Set(['en', 'tr']));
    for (const v of vakalar) {
      dilSec(v.dil);
      const g = v.tur;
      const satirlar = defterTuru(
        { sira: g.sira, sembol: g.sembol, aralik: g.aralik, durum: g.durum, kalip: g.kalip, netP1x: g.netP1x, ucretP1x: g.ucretP1x ?? null, karar: g.karar, sonuc: g.sonuc, secimYazili: v.secimYazili ?? false },
        { turSuresiMs: v.turSuresiMs ?? null, kararSuresiMs: v.kararSuresiMs ?? null },
      );
      expect({ ad: v.ad, satirlar: fiksturBicimi(satirlar) }).toEqual({ ad: v.ad, satirlar: v.beklenen });
    }
  });
});

describe('D2 tablolar', () => {
  it('para gösteren kalıplar; bilinmeyen kalıp para göstermez', () => {
    expect(TRAIN_KALIPLARI.filter(paraliMi)).toEqual(['tp-sl-tur', 'sinyal-seferi', 'cagri', 'bolge', 'zamana-yayma', 'likidite', 'tasfiye', 'sikisma']);
    expect(paraliMi('yarinin-kalibi')).toBe(false);
    expect(TRAIN_KALIPLARI.filter(defterGosterilirMi)).toEqual(['tp-sl-tur', 'sinyal-seferi', 'cagri', 'bolge', 'zamana-yayma', 'likidite', 'tasfiye', 'sikisma', 'itki', 'kabul-ret']);
  });
  kosullu(iosVar, 'IOS')('para kümesi iOS `SKTrainKalip.paraliMi` gövdesiyle eşit', () => {
    const src = iosOku('CryptoHighway/SK/Train/SKTrainModelleri.swift');
    expect(src).not.toBeNull();
    const govde = /var paraliMi: Bool \{([\s\S]*?)\n {4}\}/.exec(src as string)?.[1] ?? '';
    const ad: Record<string, string> = { tpSlTur: 'tp-sl-tur', sinyalSeferi: 'sinyal-seferi', zamanaYayma: 'zamana-yayma', kabulRet: 'kabul-ret' };
    const ios = [...govde.matchAll(/case ([^:]+): return true/g)].flatMap(m => m[1].split(',').map(x => x.trim().replace(/^\./, ''))).map(x => ad[x] ?? x);
    expect(ios.length).toBeGreaterThan(0);
    expect(ios.sort()).toEqual(TRAIN_KALIPLARI.filter(paraliMi).sort());
  });
  it('durum rolü: açık vurgu · bekleyen amber (seçim yazılmışsa soluk) · gerisi soluk', () => {
    expect(['ACIK', 'BEKLIYOR', 'KAPANDI', 'VOID', 'KACIRILDI_GECERLI', 'SURESI_DOLDU', 'yarinin-durumu'].map(d => durumRolu(d))).toEqual(
      ['vurgu', 'amber', 'soluk', 'soluk', 'soluk', 'soluk', 'soluk']);
    expect(durumRolu('BEKLIYOR', true)).toBe('soluk');
  });
  it('etiket: kısa ad, yer tutucu aralık düşer, likidite üç ad, P17 yalnız sembol', () => {
    dilSec('en');
    expect(turEtiketi('sinyal-seferi', 'BTCUSDT', '15m')).toBe('BTC · 15M');
    expect(turEtiketi('sinyal-seferi', 'BTCUSDT', '-')).toBe('BTC');
    expect(turEtiketi('likidite', 'BTCUSDT,QUICKUSDT,ATOMUSDT', '-')).toBe('BTC · QUICK · ATOM');
    expect(turEtiketi('kabul-ret', 'SOLUSDT', '1m')).toBe('SOL');
    dilSec('tr');
    expect(turEtiketi('tp-sl-tur', 'ETHUSDT', '1s')).toBe('ETH · 1SN');
  });
});

describe('D2b ders süre sabitleri (iOS SKDersOynatici ROUND_MS · FLAG_MS)', () => {
  it('sayı → ms; yoksa ya da sayı değilse null (neden çizilmez)', () => {
    expect(dersSureleri({ ROUND_MS: { deger: 900000 }, FLAG_MS: { deger: 60000 } })).toEqual({ turSuresiMs: 900000, kararSuresiMs: 60000 });
    expect(dersSureleri({ ROUND_MS: { deger: '900000' } })).toEqual({ turSuresiMs: null, kararSuresiMs: null });
    expect(dersSureleri(undefined)).toEqual({ turSuresiMs: null, kararSuresiMs: null });
  });
});

describe('D3 kanıt satırları (iOS SKDolumSatiri · SKFundingSatiri)', () => {
  it('dolum ve funding, EN ve TR', () => {
    dilSec('en');
    expect(dolumSatiri({ fiyat: '81108.11', adet: '0.0123', yon: 'BUY', ucretP1x: 10 })).toEqual({
      sol: [{ metin: 'BUY', rol: 'veri' }, { metin: '$81,108.11 × 0.0123', rol: 'govde', sayisal: true }],
      sag: [{ metin: 'FEE · $0.10', rol: 'etiket', sayisal: true }],
    });
    const funding = { funding: { satirlar: [{ anMs: Date.UTC(2026, 10, 13, 8, 0), oran: -0.0001, tutarP1x: 25 }, { oran: 0.0002 }, 'bozuk'] } };
    expect(fundingSatirlari(funding)).toEqual([
      { sol: [{ metin: 'FUNDING', rol: 'etiket' }, { metin: '08:00 UTC', rol: 'etiket', sayisal: true }, { metin: '-0.01%', rol: 'etiket', sayisal: true }], sag: [{ metin: '+$0.25', rol: 'veri', sayisal: true }] },
      { sol: [{ metin: 'FUNDING', rol: 'etiket' }, { metin: '+0.02%', rol: 'etiket', sayisal: true }], sag: [] },
    ]);
    dilSec('tr');
    expect(dolumSatiri({ fiyat: '81108.11', adet: '0.0123', yon: 'SELL', ucretP1x: 10 }).sol).toEqual([
      { metin: 'SAT', rol: 'zarar' }, { metin: '$81.108,11 × 0,0123', rol: 'govde', sayisal: true }]);
    expect(fundingSatirlari(funding)[0].sol.map(x => x.metin)).toEqual(['FONLAMA', '08:00 UTC', '-%0,01']);
    expect(fundingSatirlari(null)).toEqual([]);
  });
});

describe('D4 tek ev', () => {
  const oku = (y: string) => fs.readFileSync(path.join(__dirname, '..', y), 'utf8');
  it('TrainDefter.tsx sunumu çizer: kendi sözü, sayı biçimi, literal rengi yok', () => {
    const src = oku('defter/TrainDefter.tsx');
    expect(src).toMatch(/defterTuru\(/);
    expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|\.sonuc\?\.|\.sonuc\[|sayiMetni|fiyatDolar|p1xMetni|p1xIsaretli|pnl\(|\btf\(/);
    expect(src.match(/\bt\('[^']+'/g)).toEqual(["t('sk.train.etiket.defter'", "t('sk.m3.durum.bos'"]);
    // emülatör karesi (P05 «+1.50R» kenardan taşıyordu): parça iOS `skTekSatir` gibi küçülür, satırdan taşmaz
    expect(src.match(/style=\{styles\.parca\}/g)?.length).toBe(3);
    expect(src).toMatch(/parca: \{ flexShrink: 1 \}/);
  });
  it('oynatıcı: karne dersi alır, defter yalnız iOS kümesinde ve süreler ders sabitinden (R-A bağlamı)', () => {
    const src = oku('DersOynatici.tsx');
    expect(src).toMatch(/<TrainKarne sefer=\{sefer\} tur=\{kapanan\} ders=\{ders\} \/>/);
    expect(src).toMatch(/defterGosterilirMi\(ders\.kalip\) \? <TrainDefter turlar=\{sefer\.turlar\} \{\.\.\.dersSureleri\(ders\.sabitler\)\} \/>/);
  });
  it('bilesen.tsx defteri yalnız dışa aktarır; kopyası yok', () => {
    const src = oku('bilesen.tsx');
    expect(src).toMatch(/export \{ TrainDefter \} from '\.\/defter\/TrainDefter'/);
    expect(src).not.toMatch(/const DolumSatiri|const TrainDefter\b/);
  });
});
