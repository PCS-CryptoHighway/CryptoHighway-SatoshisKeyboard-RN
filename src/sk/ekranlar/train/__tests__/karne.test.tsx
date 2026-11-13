/**
 * R-D · karne, öğretmen cümlesi, kalıp karnesi anahtarı — iOS `SKKarne` · `SKOgretmenCumlesi` · `SKCumleBicimi` ·
 * `SKKarakterGelisi` · `SKKalipKarnesi` eşleri.
 *   K1 iOS P08 fikstürünün cümleleri (`sk_p08_karne_fikstur.json`: sunucunun karne.cumle + dersin sonucCumleleri)
 *      iOS nöbetinin beklediği metne EN + TR birebir (`sk_p08_karne_guard.py` EN_CUMLE · TR_ELLE, nöbetin kendi tablosu koşulur)
 *   K2 her değer türünün biçimi EN + TR; null değer, bilinmeyen tür, bilinmeyen ad «—»
 *   K3 `train:` katalog cümlesi: belirteç sırası, boşluk satır çizmez, çoğul satır p1'in ham sayısını sayar
 *   K4 hangi satırlar (cumle + bitis, P04 ders.cumle, P18 önce tur); geliş tablosu iOS 543 fikstürüyle (`gelis` · `karar`)
 *   K5 anahtar = iOS `varMi` listesi; yazılmamış girdi: oynanamayan derste dürüst satır, oynanabilende bölüm yok
 *   K6 para: alan kalıp brüt → ücret → net + sefer çizer; parasız kalıpta $ rozeti ve para satırı yok; P08 tasfiyesi brüt/ücret yazmaz
 */
import React from 'react';
// X218: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import TestRenderer, { act } from 'react-test-renderer';
import { kardesKaynak, kosullu } from '../../../../../tools/jest/kardesDepo';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
const mockI18n: { language: string } = require('i18next');

import { cumleMetni, cumleSatirlari, degerMetni, gelis, gelisKarari, P02_GECIKMESI_SN, type CumleDegeri, type CumleSatiri } from '../karne/OgretmenCumlesi';
import { KALIP_KARNELERI, KalipKarnesi, kalipKarnesiVarMi } from '../karne/kalipKarnesi';
import { TrainKarne, parasizMi, seferSatirlari, turSonucuSatirlari, type KarneDersi } from '../karne/TrainKarne';
import { TRAIN_KALIPLARI, type Sefer, type Tur } from '../tipler';
import { RN_OYNANAN_KALIPLAR } from '../bicim';

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string): string | null => {
  const r = spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
/** iOS nöbetinin elle yazılmış tablosu: `bas`…`son` arası Python koşulur, istenen adlar JSON döner. */
const pyTablo = (yol: string, bas: string, son: string, adlar: string[]): Record<string, unknown> => {
  const k = iosOku(yol) ?? '';
  const i = k.indexOf(bas);
  const j = k.indexOf(son, i);
  if (i < 0 || j < 0) throw new Error(`${yol}: tablo sınırı yok`);
  const py = `${k.slice(i, j)}\nimport json\nprint(json.dumps({${adlar.map(a => `"${a}": ${a}`).join(', ')}}))`;
  const r = spawnSync('python3', ['-I', '-c', py], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`${yol}: python ${r.stderr}`);
  return JSON.parse(r.stdout);
};
const dilSec = (d: 'en' | 'tr') => { mockI18n.language = d; };
afterEach(() => dilSec('en'));

describe('K1 iOS P08 cümleleri', () => {
  kosullu(iosVar, 'IOS')(`EN ve TR iOS nöbetinin metnine eşit (iOS ${IOS.ref})`, () => {
    const ham = iosOku('tools/numbers/sk_p08_karne_fikstur.json');
    expect(ham).not.toBeNull();
    const bek = pyTablo('tools/numbers/sk_p08_karne_guard.py', 'TR_ELLE = {', '\n\n\ndef oku', ['TR_ELLE', 'EN_CUMLE']) as {
      TR_ELLE: Record<string, { cumle: string[] }>; EN_CUMLE: Record<string, string[]>;
    };
    const f = JSON.parse(ham as string) as { sonucCumleleri: Record<'en' | 'tr', Record<string, string>>; tekil: Array<{ karne: Record<string, unknown> }> };
    const durumlar: Array<['en' | 'tr', string, string[]]> = [
      ...Object.entries(bek.EN_CUMLE).map(([i, c]) => ['en', i, c] as ['en', string, string[]]),
      ...Object.entries(bek.TR_ELLE).map(([i, x]) => ['tr', i, x.cumle] as ['tr', string, string[]]),
    ];
    expect(durumlar.length).toBeGreaterThanOrEqual(4);
    for (const [dil, i, beklenen] of durumlar) {
      dilSec(dil);
      const satirlar = cumleSatirlari(f.tekil[Number(i)].karne, 'tasfiye');
      expect({ dil, i, c: satirlar.map(s => cumleMetni(s, f.sonucCumleleri[dil])) }).toEqual({ dil, i, c: beklenen });
    }
  });
});

const d = (tur: string, deger: CumleDegeri['deger'], ondalik = 0, ek: Partial<CumleDegeri> = {}): CumleDegeri => ({ tur, deger, ondalik, ...ek });
describe('K2 değer biçimleri', () => {
  it('her tür, EN sonra TR', () => {
    const vakalar: Array<[CumleDegeri, string, string]> = [
      [d('para', 1259, 2), '+$12.59', '+$12,59'],
      [d('para', -75, 2), '-$0.75', '-$0,75'],
      [d('para', 0, 2), '$0.00', '$0,00'],
      [d('tutar', 123456, 2), '$1,234.56', '$1.234,56'],
      [d('fiyat', 83870.5843, 2), '$83,870.58', '$83.870,58'],
      [d('fiyat', -5, 0), '-$5', '-$5'],
      [d('yuzde', 1.6086, 2), '1.61%', '%1,61'],
      [d('yuzdeIsaretli', -0.1269, 2), '-0.13%', '-%0,13'],
      [d('yuzdeIsaretli', 0.001, 2), '0.00%', '%0,00'],
      [d('carpan', 126.9, 0), '127x', '127x'],
      [d('kat', 3.2549, 1), '3.3', '3,3'],
      [d('sayi', 1234, 0), '1,234', '1.234'],
      [d('r', 1.5, 2), '1.50', '1,50'],
      [d('sure', 56159988, 0), '15:35:59', '15:35:59'],
      [d('metin', 'ATOMUSDT'), 'ATOMUSDT', 'ATOMUSDT'],
      [d('plan', 'spread'), 'SPREAD', 'PARÇALI'],
      [d('plan', 'yarin'), '—', '—'],
      [d('etiket', 'train:p09.dogru'), 'RIGHT', 'DOĞRU'],
      [d('etiket', 'train:yok.boyle'), '—', '—'],
      [d('sayi', null), '—', '—'],
      [d('sayi', 'on'), '—', '—'],
      [d('yarinki', 1), '—', '—'],
      [d('carpan', 127, 0, { sinir: '>' }), '>127x', '>127x'],
      [d('yuzde', 0.001, 3, { sinir: '<', onEtiket: 'train:p09.dogru' }), 'RIGHT <0.001%', 'DOĞRU <%0,001'],
      [d('yuzde', 2, 0, { onEtiket: 'train:yok.boyle' }), '—', '—'],
    ];
    for (const [i, dil] of [[1, 'en'], [2, 'tr']] as const) {
      dilSec(dil);
      for (const v of vakalar) expect({ dil, v: v[0], m: degerMetni(v[0]) }).toEqual({ dil, v: v[0], m: v[i] });
    }
  });
});

describe('K3 katalog cümlesi (KARAR 140)', () => {
  const satir = (anahtar: string, degerler: Record<string, CumleDegeri>): CumleSatiri => ({ anahtar, degerler });
  it('belirteç sırası; boşluk ya da bilinmeyen anahtar satır çizmez; çoğul satır p1 sayar', () => {
    expect(cumleMetni(satir('train:p12.cumle.izleniyor', { p1: d('sayi', 1) }), {})).toBe('1 is still on watch.');
    expect(cumleMetni(satir('train:p12.cumle.izleniyor', { p1: d('sayi', 3) }), {})).toBe('3 are still on watch.');
    expect(cumleMetni(satir('train:p12.cumle.izleniyor', { p1: d('metin', 'x') }), {})).toBeNull();
    expect(cumleMetni(satir('train:p12.cumle.izleniyor', { p2: d('sayi', 3) }), {})).toBeNull();
    expect(cumleMetni(satir('train:yok.boyle', {}), {})).toBeNull();
    dilSec('tr');
    expect(cumleMetni(satir('train:p12.cumle.izleniyor', { p1: d('sayi', 3) }), {})).toBe('3 tanesi hâlâ izleniyor.');
    expect(cumleMetni(satir('yok', {}), { var: 'x' })).toBeNull();
    expect(cumleMetni(satir('a', { n: d('sayi', 2) }), { a: '{{n}} · {{n}}' })).toBe('2 · 2');
  });
});

describe('K4 hangi satırlar, ne zaman', () => {
  it('cumle + bitis; P04 ders.cumle; P18 önce tur; bozuk satır düşer', () => {
    const r = (anahtar: string) => ({ anahtar, degerler: {} });
    expect(cumleSatirlari({ cumle: [r('a')], bitis: [r('b'), { anahtar: 7 }, { anahtar: 'c', degerler: { x: { deger: 1 } } }] }, 'sinyal-seferi').map(x => x.anahtar)).toEqual(['a', 'b']);
    expect(cumleSatirlari({ ders: { cumle: [r('d')] } }, 'bolge').map(x => x.anahtar)).toEqual(['d']);
    expect(cumleSatirlari({ tur: { cumle: [r('t')] }, ders: { cumle: [r('d')] } }, 'akis').map(x => x.anahtar)).toEqual(['t']);
    expect(cumleSatirlari({ tur: { cumle: [] }, ders: { cumle: [r('d')] } }, 'akis').map(x => x.anahtar)).toEqual(['d']);
    expect(cumleSatirlari(null, 'tp-sl-tur')).toEqual([]);
  });
  it('P02 sefer sonu ayrı geliş, 2,4 sn sonra', () => {
    expect(P02_GECIKMESI_SN).toBe(2.4);
    expect(gelis('sinyal-seferi', 'c', false)).toEqual({ kimlik: 'c·bitti', gecikme: 2.4 });
    expect(gelis('tp-sl-tur', 'c', false)).toEqual({ kimlik: 'c', gecikme: 0 });
  });
  kosullu(iosVar, 'IOS')('geliş ve karar tabloları iOS 543 fikstürüyle (`sk_ortak_roller_543_fikstur.json`)', () => {
    const ham = iosOku('tools/numbers/sk_ortak_roller_543_fikstur.json');
    expect(ham).not.toBeNull();
    const f = JSON.parse(ham as string) as {
      gelis: Array<{ kalip: string; seferId: string; seferAcik: boolean; kimlik: string; gecikme: number }>;
      karar: Array<{ gorulen: string | null; kimlik: string; gecikme: number; dolu: boolean; beklenen: string }>;
    };
    expect(f.gelis.length).toBeGreaterThanOrEqual(10);
    for (const g of f.gelis) expect(gelis(g.kalip, g.seferId, g.seferAcik)).toEqual({ kimlik: g.kimlik, gecikme: g.gecikme });
    expect(f.karar.length).toBeGreaterThanOrEqual(3);
    for (const k of f.karar) {
      const s = gelisKarari(k.gorulen, { kimlik: k.kimlik, gecikme: k.gecikme }, k.dolu);
      expect(s.tur === 'goster' ? `goster:${s.gecikme}` : s.tur).toBe(k.beklenen);
    }
  });
});

const tur = (o: Partial<Tur> = {}): Tur => ({
  id: 't1', sira: 1, kalip: 'tasfiye', durum: 'KAPANDI', sembol: 'BTCUSDT', aralik: '1h', acilisMumMs: null, kapanisMumMs: null,
  karar: {}, sonuc: { brutP1x: 420 }, netP1x: 350, ucretP1x: 70, oyuncuKarari: true, kararAni: null, kapatan: null, sinyalId: null,
  olusturuldu: '2026-11-13T10:00:00.000Z', kapandi: null, dolumlar: [], gorunurDurum: null, ...o,
});
const sefer = (o: Partial<Sefer> = {}): Sefer => ({
  id: 's1', dersId: 'P08', durum: 'BITTI', baslangicP1x: 0, bakiyeP1x: 350, hedefTur: 1, bitenTur: 1, acildi: '2026-11-13T10:00:00.000Z',
  bitti: null, turlar: [], karne: { puan: 71.6 }, siradakiTur: null, odul: null, ...o,
} as Sefer);
const metinler = (kok: TestRenderer.ReactTestInstance): string[] =>
  kok.findAll(n => typeof n.props.children === 'string' && (n.type as unknown) === 'Text').map(n => n.props.children as string);
const cizilen: TestRenderer.ReactTestRenderer[] = [];
const ciz = (el: React.ReactElement) => {
  let r: TestRenderer.ReactTestRenderer | undefined;
  act(() => { r = TestRenderer.create(el); });
  cizilen.push(r as TestRenderer.ReactTestRenderer);
  return r as TestRenderer.ReactTestRenderer;
};
afterEach(() => { act(() => { cizilen.splice(0).forEach(r => r.unmount()); }); });

describe('K5 kalıp karnesi anahtarı', () => {
  kosullu(iosVar, 'IOS')('anahtar = iOS `SKKalipKarnesi.varMi` listesi', () => {
    const src = iosOku('CryptoHighway/SK/Train/SKKalipKarnesi.swift') ?? '';
    const liste = /static func varMi\(_ dersId: String\) -> Bool \{ \[([^\]]+)\]/.exec(src)?.[1] ?? '';
    const ios = [...liste.matchAll(/"(P\d+)"/g)].map(m => m[1]);
    expect(ios.length).toBeGreaterThanOrEqual(16);
    expect(Object.keys(KALIP_KARNELERI)).toEqual(ios);
    expect(kalipKarnesiVarMi('P04')).toBe(false);
  });
  it('yazılmamış girdi: oynanamayan derste dürüst satır, oynanabilende bölüm yok', () => {
    const karne = { puan: 1 };
    const oynanmaz = ciz(<KalipKarnesi ders={{ id: 'P15', kalip: 'sikisma' }} sefer={sefer()} karne={karne} />);
    expect(metinler(oynanmaz.root)).toEqual(['UPDATE THE APP TO PLAY THIS LESSON']);
    expect(RN_OYNANAN_KALIPLAR.has('sinyal-seferi')).toBe(true);
    // R-9: P02 bölümü yazıldı (iOS `SKP02Karnesi`) — `egri`siz karnede yalnız CAMPAIGN başlığı, eğri yok (uydurma çizim yok).
    const oynanir = ciz(<KalipKarnesi ders={{ id: 'P02', kalip: 'sinyal-seferi' }} sefer={sefer()} karne={karne} />);
    expect(metinler(oynanir.root)).toEqual(['CAMPAIGN']);
  });
});

describe('K6 para', () => {
  it('parasız kalıplar iOS `rejim` bayrağı; bilinen öbür kalıplar para gösterir', () => {
    expect(TRAIN_KALIPLARI.filter(parasizMi)).toEqual(['rejim', 'ikili', 'itki', 'kabul-ret', 'akis']);
  });
  it('tur: brüt → ücret → (funding) → net; P08 tasfiyesi brüt ve ücreti yazmaz', () => {
    expect(turSonucuSatirlari({ sonuc: { brutP1x: 420, funding: { netP1x: -25 } }, ucretP1x: 70 }, 325).map(s => [s.etiket, s.deger ?? null, s.rol])).toEqual([
      ['GROSS RESULT', '+$4.20', 'veri'], ['FEE · $0.70', null, 'soluk'], ['FUNDING', '-$0.25', 'zarar'], ['NET RESULT', '+$3.25', 'veri'],
    ]);
    expect(turSonucuSatirlari({ sonuc: { brutP1x: -8032, kapanis: 'tasfiye' }, ucretP1x: 500 }, -10000).map(s => s.etiket)).toEqual(['NET RESULT']);
    // brüt sunucudan gelmediyse geri türetilmez
    expect(turSonucuSatirlari({ sonuc: null, ucretP1x: 70 }, 350).map(s => s.etiket)).toEqual(['FEE · $0.70', 'NET RESULT']);
    dilSec('tr');
    expect(seferSatirlari(sefer()).map(s => [s.etiket, s.deger])).toEqual([['SEFER · NET SONUÇ', '+$3,50'], ['KARNE', '72']]);
    expect(seferSatirlari(sefer({ baslangicP1x: 100000, bakiyeP1x: 100350, karne: null, araKarne: { puan: 40 } })).map(s => [s.etiket, s.deger])).toEqual([['SEFER', '$1.003,50'], ['KARNE', '40']]);
  });
  it('kart: para kalıbında $ rozeti + para satırı; parasız kalıpta ikisi de yok', () => {
    const para = ciz(<TrainKarne sefer={sefer()} tur={tur()} ders={{ id: 'P15', kalip: 'sikisma' }} />);
    expect(para.root.findAll(n => n.props.testID === 'sk-rozet-sanal').length).toBeGreaterThan(0);
    expect(metinler(para.root)).toEqual(expect.arrayContaining(['GROSS RESULT', 'NET RESULT', 'CAMPAIGN · NET RESULT', 'UPDATE THE APP TO PLAY THIS LESSON']));
    const ders: KarneDersi = { id: 'P09', kalip: 'rejim', sonucCumleleri: { a: 'Read {{n}}.' } };
    const parasiz = ciz(<TrainKarne sefer={sefer({ karne: { cumle: [{ anahtar: 'a', degerler: { n: { tur: 'sayi', deger: 3, ondalik: 0 } } }] } })} tur={tur({ kalip: 'rejim', netP1x: 0 })} ders={ders} />);
    expect(parasiz.root.findAll(n => n.props.testID === 'sk-rozet-sanal').length).toBe(0);
    const m = metinler(parasiz.root);
    expect(m.some(x => x.includes('$'))).toBe(false);
    expect(m).toEqual(expect.arrayContaining(['Read 3.']));
  });
});
