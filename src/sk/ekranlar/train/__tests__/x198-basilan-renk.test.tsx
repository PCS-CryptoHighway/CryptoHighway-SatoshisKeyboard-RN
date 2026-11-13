/**
 * X198-RN · Train karnesinde para rengi BASILAN değerden (iOS be8f5cad `fix(x198)`; web ikizi 40ea5c0
 * `tests/w-x198-basilan-renk.test.ts`). Kural: renk sente yuvarlanmış basılan değerin yönünden; «$0.00» soluk; ham işaret
 * (`> 0`, `< 0`, varlık) rolü seçmez. Aynı roldeki her karne para hücresi:
 *  R1 P11 / P12 ücret ortalaması (kesirli P1X: 0,4 → «$0.00» soluk · 0,6 → «-$0.01» zarar) — iOS guard «X198 kesirli»
 *  R2 P08 tasfiye dökümü (`kayipRolu`): sıfır satır soluk, eksik alan «—» soluk — iOS guard «X198 sıfır döküm» / «eksik döküm»
 *  R3 P05 çıkış noktası (`cikisRolu` + çağıranın `pnlYonu`) ve defter GREEN/RED rozeti (sente sıfır net GREEN; −1 P1X RED değil)
 *  R4 P01 «AVERAGE AT SL» basılan değerden (`ortRol`), sabit zarar değil
 *  R5 tarama: Train'de para alanından ham işaretle 'zarar' seçen üçlü yok
 */
import * as fs from 'fs';
import * as path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../../../services/apiClient', () => ({ apiClient: { get: jest.fn(), post: jest.fn() } }));

// eslint-disable-next-line import/first
import { pnlRolu, pnlYonu } from '../bicim';
// eslint-disable-next-line import/first
import * as P11 from '../kalip/tpSlTur/P11Parcalar';
// eslint-disable-next-line import/first
import * as P12 from '../kalip/tpSlTur/P12Parcalar';
// eslint-disable-next-line import/first
import { cikisRolu } from '../kalip/tpSlTur/P05Parcalar';
// eslint-disable-next-line import/first
import { kayipRolu, sonKapanis } from '../kalip/tasfiye/sunum';
// eslint-disable-next-line import/first
import { baslikRozeti, type DefterTurGirdisi } from '../defter/sunum';

const hucre = (h: { metin: string; rol: string }) => [h.metin, h.rol];

describe('X198 · basılan değerden renk', () => {
  it('pnlYonu: sente yuvarlanmış basılan yön (−1 · 0 · +1)', () => {
    expect([0.4, -0.4, 0.5, -0.6, 1, -1, 0].map(pnlYonu)).toEqual([0, 0, 1, -1, 1, -1, 0]);
    expect([0.4, -0.6].map(pnlRolu)).toEqual(['soluk', 'zarar']);
  });

  it('R1 P11 kare4 kesirli: ücret/brüt/net «$0.00» soluk · 0,6 P1X ücret «-$0.01» zarar (iOS guard birebir)', () => {
    const o = { hedef: 10, acik: null, ucretOrani: 0.001, simdiMs: 0 };
    const kes = P11.kare4({ n: 1, ucretP1x: 0.4, brutP1x: 0.3, netP1x: -0.4 }, o);
    const kes2 = P11.kare4({ n: 1, ucretP1x: 0.6 }, o);
    expect([hucre(kes.ucret), hucre(kes.brut), hucre(kes.net), hucre(kes2.ucret)]).toEqual([
      ['$0.00', 'soluk'], ['$0.00', 'soluk'], ['$0.00', 'soluk'], ['-$0.01', 'zarar'],
    ]);
    expect(hucre(P11.ucretHucresi(-50))).toEqual(['+$0.50', 'veri']); // iade: −ücret artı yönde (iOS `para(-ucret)`)
  });

  it('R1 P12 ayna kesirli: ücret/net «$0.00» soluk · 0,6 P1X ücret «-$0.01» zarar', () => {
    const kes = P12.ayna({ n: 1, ucretP1x: 0.4, netP1x: -0.4 }, 10, 0.001);
    const kes2 = P12.ayna({ n: 1, ucretP1x: 0.6 }, 10, 0.001);
    expect([hucre(kes.ucret), hucre(kes.net), hucre(kes2.ucret)]).toEqual([['$0.00', 'soluk'], ['$0.00', 'soluk'], ['-$0.01', 'zarar']]);
  });

  it('R2 P08 sıfır döküm satırı soluk; eksik alan «—» soluk (iOS guard «X198 sıfır/eksik döküm»)', () => {
    const sifir = { kapanis: 'tasfiye', brutP1x: -9000, cikisUcretiP1x: 0, kalanBakimP1x: 0, teminatP1x: 9000, acilisUcretiP1x: 0 };
    const d = sonKapanis(sifir, 0.001)!.satirlar.slice(0, 5).map(s => [s.etiket, s.deger, s.rol]);
    expect(d).toEqual([
      ['PRICE LOSS', '-$90.00', 'zarar'],
      ['EXIT FEE', '$0.00 · 0.1%', 'soluk'],
      ['MAINTENANCE LEFT', '$0.00', 'soluk'],
      ['= MARGIN', '-$90.00', 'zarar'],
      ['OPEN FEE', '$0.00 · 0.1%', 'soluk'],
    ]);
    const eksik = sonKapanis({ kapanis: 'tasfiye' }, null)!.satirlar.slice(0, 5).map(s => [s.etiket, s.deger, s.rol]);
    expect(eksik).toEqual(['PRICE LOSS', 'EXIT FEE', 'MAINTENANCE LEFT', '= MARGIN', 'OPEN FEE'].map(e => [e, '—', 'soluk']));
    expect([null, 0, 1, -1, 9000].map(kayipRolu)).toEqual(['soluk', 'soluk', 'zarar', 'zarar', 'zarar']);
  });

  it('R3 P05 çıkış noktası: girildi yön −1 zarar · 0 soluk · +1 veri; bırakıldı/kaçtı/net yok veri (iOS 546 tablosu)', () => {
    const v: Array<[string, number | null]> = [['enter', -1], ['enter', 1], ['enter', 0], ['pass', -1], ['missed', null], ['enter', null]];
    expect(v.map(([m, y]) => cikisRolu(m, y))).toEqual(['zarar', 'veri', 'soluk', 'veri', 'veri', 'veri']);
    // Çağıran yönü BASILAN net'ten verir (iOS `netYon: tur.netP1x.map { SKSanalDolar.yon(SKTrainPara.dolar($0)) }`).
    const s = fs.readFileSync(path.resolve(__dirname, '../kalip/tpSlTur/P05Parcalar.tsx'), 'utf8');
    expect(s).toMatch(/cikis=\{cikisRolu\(mode, tur\.netP1x === null \|\| tur\.netP1x === undefined \? null : pnlYonu\(tur\.netP1x\)\)\}/);
  });

  it('R3 P05 defter rozeti: GREEN/RED basılan net yönünden — sente sıfır net GREEN, −1 P1X («-$0.01») RED', () => {
    const g = (netP1x: number): DefterTurGirdisi =>
      ({ sira: 1, sembol: 'BTC', aralik: '1m', durum: 'KAPANDI', kalip: 'tpSlTur', netP1x, karar: {}, sonuc: { ders: 'P05', mode: 'enter' } }) as unknown as DefterTurGirdisi;
    const rol = (n: number) => (baslikRozeti(g(n)).parca as { rol: string }).rol;
    expect([rol(0), rol(-0.4), rol(0.4), rol(-1), rol(250)]).toEqual(['veri', 'veri', 'veri', 'zarar', 'veri']);
  });

  it('R4 P01 «AVERAGE AT SL» rolü basılan değerden (`ortRol`), sabit zarar değil', () => {
    const s = fs.readFileSync(path.resolve(__dirname, '../kalip/tpSlTur/P01Parcalar.tsx'), 'utf8');
    expect(s).toMatch(/etiket=\{t\('sk\.train\.p01\.slOrt'\)\} deger=\{ortPnl\(al\)\} rol=\{ortRol\(al\)\}/);
    expect(s).toMatch(/const ortRol = \(p: number \| null\): SkRol => \(p === null \? 'soluk' : pnlRolu\(p\)\);/);
  });

  it('R5 tarama: Train kaynaklarında para alanından ham işaretle rol seçen üçlü yok', () => {
    const KOK = path.resolve(__dirname, '..');
    const dosyalar: string[] = [];
    const dolas = (d: string) => {
      for (const a of fs.readdirSync(d)) {
        const y = path.join(d, a);
        if (a === '__tests__') continue;
        if (fs.statSync(y).isDirectory()) dolas(y);
        else if (/\.tsx?$/.test(a)) dosyalar.push(y);
      }
    };
    dolas(KOK);
    expect(dosyalar.length).toBeGreaterThan(40);
    const desen = /\b\w*(?:P1x|p1x|Usd|usd)\b[\w.()!]*(?:\s*\?\?\s*0\)?)?\s*(?:>=?|<=?)\s*0\s*\?\s*(?:rozet\(|'(?:zarar|veri|kazanc)')/;
    // Kuralın kendi yardımcıları: basılan değeri önce sente yuvarlar (`pnlRolu` · `yonRolu` · `pnlYonu`). `p1xRolu` TAM SAYI
    // P1X okur (defter turu netP1x / trunc): 1 P1X = «$0.01» basılı → ham işaret = basılan işaret.
    const izinli = [/export const pnlRolu = /, /export const yonRolu = \(usd: number\)[^\n]*sentSifir\(usd\)/, /const p1xRolu = \(p1x: number\)/, /pnlYonu\(/];
    const ihlal = dosyalar.flatMap(f =>
      fs.readFileSync(f, 'utf8').split('\n').filter(l => desen.test(l) && !/^\s*(\/\/|\*)/.test(l) && !izinli.some(r => r.test(l))).map(l => `${path.relative(KOK, f)}: ${l.trim()}`),
    );
    expect(ihlal).toEqual([]);
  });
});
