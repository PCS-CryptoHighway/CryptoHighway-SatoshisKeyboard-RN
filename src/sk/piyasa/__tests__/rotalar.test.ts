/**
 * A-13 kancası için kayıt dosyası (A-25). Ortak dosyaya dokunulmadı: bugün
 * `yol.ts`te iki yol hâlâ dürüst boş kök; A-13 birleşince bu dosya tek
 * satırla bağlanır ve aşağıdaki "bugün boş kök" testi bilerek kırılır —
 * o gün `bos` → `rota` olduğunu doğrulayan teste dönüşür.
 */
import { rotalar, PIYASA_ROTALARI } from '../rotalar';
import { YOL_TABLOSU, bosKok } from '../../kabuk/yol';
import { SK_YOLLAR } from '../../kabuk/sozlesme';

jest.mock('react-native-webview', () => ({ WebView: () => null }));

describe('piyasa kayıt dosyası (A-13 biçimi)', () => {
  it('iki yol, iki ekran; adlar tekil ve tutarlı', () => {
    expect(Object.keys(rotalar.yollar).sort()).toEqual(['manipulation', 'tokenLaunch']);
    expect(rotalar.ekranlar.map(e => e.ad).sort()).toEqual([PIYASA_ROTALARI.manipulation, PIYASA_ROTALARI.tokenLaunch].sort());
    for (const [yol, hedef] of Object.entries(rotalar.yollar)) {
      expect(rotalar.ekranlar.some(e => e.ad === hedef?.rota)).toBe(true);
      expect(SK_YOLLAR).toContain(yol);
    }
    for (const e of rotalar.ekranlar) expect(typeof e.component).toBe('function');
  });

  it('bugün (A-13 öncesi) iki yol yol.ts\'te dürüst boş kök, ⓘ iOS kökününki', () => {
    expect(bosKok('manipulation')?.bilgi).toBe('manip.page');
    expect(bosKok('tokenLaunch')?.bilgi).toBe('launch.page');
    const h = YOL_TABLOSU.manipulation;
    expect(h !== null && 'rota' in h).toBe(false);
  });
});
