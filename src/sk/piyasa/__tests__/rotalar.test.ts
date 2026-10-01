/**
 * A-25 kaydı A-13 kancasında (`src/sk/ekranlar/piyasa/rotalar.ts`): iki
 * tabanda-boş yol gerçek ekrana açılır, çift/kopuk kayıt yok, ⓘ kimliği
 * tabanda yerinde kalır.
 */
import { rotalar } from '../../ekranlar/piyasa/rotalar';
import { kayitDenetimi, skGruplari } from '../../ekranlar/kayit';
import { YOL_TABANI, bosKok, rnHedefi, yolYurut } from '../../kabuk/yol';
import { ManipulationEkrani } from '../ManipulationEkrani';
import { TokenLaunchEkrani } from '../TokenLaunchEkrani';

jest.mock('react-native-webview', () => ({ WebView: () => null }));

describe('piyasa kaydı (A-13 sözleşmesi)', () => {
  it('çift / kopuk kayıt yok', () => {
    expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
  });

  it('iki yol, iki ekran; bileşenler piyasa ekranları', () => {
    expect(Object.keys(rotalar.yollar).sort()).toEqual(['manipulation', 'tokenLaunch']);
    expect(rotalar.ekranlar.map(e => [e.ad, e.component])).toEqual([
      ['SkPiyasaManipulation', ManipulationEkrani],
      ['SkPiyasaTokenLaunch', TokenLaunchEkrani],
    ]);
    expect(rotalar.devralir).toBeUndefined();
  });

  it('tabanda boş kök (ⓘ iOS kökününki) → birleşik tabloda gerçek ekran', () => {
    const taban = YOL_TABANI.manipulation;
    expect(taban && 'bos' in taban ? taban.bilgi : null).toBe('manip.page');
    expect(bosKok('manipulation')).toBeUndefined();
    expect(bosKok('tokenLaunch')).toBeUndefined();
    expect(rnHedefi('manipulation')?.rota).toBe('SkPiyasaManipulation');
    expect(rnHedefi('tokenLaunch')?.rota).toBe('SkPiyasaTokenLaunch');
  });

  it('yolYurut ekrana iter', () => {
    const navigate = jest.fn();
    expect(yolYurut('tokenLaunch', { navigate } as never)).toBe(true);
    expect(navigate).toHaveBeenCalledWith('SkPiyasaTokenLaunch', undefined);
  });
});
