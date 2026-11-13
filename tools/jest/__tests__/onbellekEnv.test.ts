/**
 * Jest önbelleği `SK_*` env'ine bağlı (Blok 158). `react-native-dotenv` `process.env.X`i dönüşümde
 * gömer; önbellek klasörü env'den bağımsız olsaydı başka kardeş deponun (Server/iOS) sonucu
 * önbellekten dönerdi (RN-activity-2 ölçümü). Bu test yapılandırmayı ayrı süreçte okur.
 */
// X222: her alt süreç süre sınırlı (120 sn + SIGKILL, girdisiz stdin ignore); takılan çağrı testi kırmızı bitirir.
import { sinirliExecFileSync as execFileSync } from '../altSurec';
import path from 'path';

const KOK = path.resolve(__dirname, '../../..');
const klasor = (env: Record<string, string>): string => {
  const temiz = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('SK_'))) as Record<string, string>;
  return execFileSync('node', ['-e', "process.stdout.write(require('./jest.config.js').cacheDirectory)"], {
    cwd: KOK,
    env: { ...temiz, ...env },
    encoding: 'utf8',
  });
};

it('SK_* env değişince önbellek klasörü değişir; SK dışı env değiştirmez; aynı env aynı klasör', () => {
  const a = klasor({ SK_SERVER_DIR: '../Server-a' });
  const b = klasor({ SK_SERVER_DIR: '../Server-b' });
  expect(a).not.toBe(b);
  expect(klasor({ SK_SERVER_DIR: '../Server-a' })).toBe(a);
  expect(klasor({ SK_SERVER_DIR: '../Server-a', BASKA_DEGISKEN: 'x' })).toBe(a);
  expect(klasor({})).not.toBe(a);
  expect(path.basename(a)).toMatch(/^jest-sk-rn-[0-9a-f]{12}$/);
});
