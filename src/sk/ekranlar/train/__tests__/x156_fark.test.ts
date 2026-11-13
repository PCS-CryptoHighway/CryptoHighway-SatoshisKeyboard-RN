/**
 * X156 · fiyat FARKI referansın hanesiyle — iOS `SKSayi.fark` eşi, iOS probe tablosuna çivili.
 *   F1 `tools/numbers/sk_fiyat_farki_x156_guard.py` `VEKTOR` @ SK_IOS_REF: her (fark | referans) → EN + TR birebir
 *      (900 @ 65.000 → `$900.00` · `$900,00`; 0,5 @ 101 → `$0.500`; referans yok / 0 / nan → iki hane)
 *   F2 P04 İLK DEĞMEYE UZAKLIK: `uzaklikDolari` bölge kenarının hanesiyle (545 fikstürü w1 $1500 · w2 $900); yoksa «—»
 *   F3 tek ev: `KalipBolge.tsx` uzaklığı yalnız `B.uzaklikDolari`dan yazar (`fiyat(z.uzaklik.fiyat)` yok)
 */
import fs from 'fs';
import path from 'path';
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliSpawnSync as spawnSync } from '../../../../../tools/jest/altSurec';
import { kardesKaynak, kosullu } from '../../../../../tools/jest/kardesDepo';
import { farkDolar } from '../../../sayi/sayi';
import { uzaklikDolari } from '../bolge/sunum';

const IOS = kardesKaynak('IOS');
const iosVar = spawnSync('git', ['-C', IOS.kok, 'rev-parse', '--git-dir']).status === 0;
const iosOku = (yol: string): string | null => {
  const r = spawnSync('git', ['-C', IOS.kok, 'show', `${IOS.ref}:${yol}`], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  return r.status === 0 ? r.stdout : null;
};
const sayi = (s: string): number | null => (s === 'nil' ? null : s === 'nan' ? NaN : Number(s));

describe('F1 iOS probe tablosu', () => {
  kosullu(iosVar, 'IOS')(`VEKTOR EN + TR birebir (iOS ${IOS.ref})`, () => {
    const ham = iosOku('tools/numbers/sk_fiyat_farki_x156_guard.py');
    expect(ham).not.toBeNull();
    const govde = (ham as string).split('VEKTOR = [')[1]?.split('\n]')[0] ?? '';
    const satirlar = [...govde.matchAll(/\("([^"|]+)\|([^"]+)", "([^"]+)", "([^"]+)"\)/g)];
    expect(satirlar.length).toBeGreaterThanOrEqual(11);
    for (const [, f, r, en, tr] of satirlar) {
      expect([f, r, farkDolar(sayi(f) as number, sayi(r), 'en'), farkDolar(sayi(f) as number, sayi(r), 'tr')]).toEqual([f, r, en, tr]);
    }
  });
});

describe('F2 P04 uzaklık doları', () => {
  it('545 fikstürü: S1 $1500 · R2 $900, kenarın hanesiyle', () => {
    expect(uzaklikDolari({ uzaklik: { fiyat: 1500 }, y0: 63000 }, 'tr')).toBe('$1.500,00');
    expect(uzaklikDolari({ uzaklik: { fiyat: 900 }, y0: 65500 }, 'tr')).toBe('$900,00');
    expect(uzaklikDolari({ uzaklik: { fiyat: 900 }, y0: 65500 }, 'en')).toBe('$900.00');
    expect(uzaklikDolari({ uzaklik: { fiyat: 0.5 }, y0: 101 }, 'en')).toBe('$0.50');
    expect(uzaklikDolari({ uzaklik: null, y0: 65500 }, 'en')).toBe('—');
  });
});

describe('F3 tek ev', () => {
  it('KalipBolge uzaklığı yalnız uzaklikDolari ile yazar', () => {
    const k = fs.readFileSync(path.join(__dirname, '../kalip/KalipBolge.tsx'), 'utf8');
    expect(k).not.toMatch(/fiyat\(z\.uzaklik\.fiyat\)/);
    expect(k.match(/B\.uzaklikDolari\(z, dil\(\)\)/g)?.length).toBe(2);
  });
});
