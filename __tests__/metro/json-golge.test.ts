/**
 * X122 ölçümü: Metro `sourceExts` sırası js · jsx · json · ts · tsx. Aynı klasörde `x.json` ile
 * `x.ts` yan yana durursa `import … from './x'` Metro'da JSON'a çözülür (jest'te `.ts`'e) — testler
 * yeşil kalırken uygulama çizim hatası verir (`hesap/dil`: `hT` undefined). Bu nöbet o gölgeyi yasaklar.
 */
import { readdirSync, statSync } from 'fs';
import { join } from 'path';

const kok = join(__dirname, '..', '..');
const dolas = (d: string): string[] =>
  readdirSync(join(kok, d)).flatMap(a => {
    const y = join(d, a);
    if (a === 'node_modules' || a === '__tests__') return [];
    return statSync(join(kok, y)).isDirectory() ? dolas(y) : [y];
  });

test('src altında aynı adlı .json ile .js/.jsx/.ts/.tsx yan yana durmaz', () => {
  const dosyalar = new Set(dolas('src'));
  const golge = [...dosyalar]
    .filter(y => y.endsWith('.json'))
    .map(y => y.slice(0, -5))
    .filter(t => ['.js', '.jsx', '.ts', '.tsx'].some(e => dosyalar.has(t + e)));
  expect(golge).toEqual([]);
});

test('hesap dili tablodan okunur (hT bir fonksiyon, anahtarı çevirir)', () => {
  const { hT } = require('../../src/sk/hesap/dil');
  expect(typeof hT).toBe('function');
  expect(hT('sk.hesap.gerekli')).not.toBe('sk.hesap.gerekli');
});
