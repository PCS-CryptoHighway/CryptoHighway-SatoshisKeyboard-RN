/**
 * A-15 · rota kaydı (A-13 sözleşmesi, `../kayit.ts`): dört yol tabanda dürüst
 * boş kökken bu grupla gerçek ekrana açılır; çift kayıt 0; `yolYurut` gerçek
 * ekrana gider (boş köke değil).
 */
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import { SK_YOLLAR } from '../../../kabuk/sozlesme';
import { BOS_KOK_ROTASI, YOL_TABANI, bosKok, rnHedefi, yolTablosu, yolYurut } from '../../../kabuk/yol';
import { SK_KABUK_ROTALARI, kayitDenetimi, skGruplari } from '../../kayit';
import { rotalar } from '../rotalar';

const YOLLAR = ['notificationsSettings', 'graphicsSettings', 'updatePassword', 'userStats'] as const;

it('dört yol: ANDROID-PARITE §1.3 #40–43, hepsi SKYol vakası; grup kayıtta "ayarlar" adıyla', () => {
  expect(Object.keys(rotalar.yollar).sort()).toEqual([...YOLLAR].sort());
  for (const y of YOLLAR) expect(SK_YOLLAR).toContain(y);
  expect(skGruplari().ayarlar).toBe(rotalar);
});

it('çift kayıt 0 (A-13 denetçisi): yollar ve ekran adları bütün gruplarda ve kabukta tek', () => {
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
  for (const e of rotalar.ekranlar) {
    expect(e.ad).toMatch(/^SkAyarlar[A-Z]/);
    expect(SK_KABUK_ROTALARI).not.toContain(e.ad);
    expect(typeof e.component).toBe('function');
  }
  expect(rotalar.devralir).toBeUndefined(); // dördü de tabanda boş kök — ezilen gerçek ekran yok
});

it('taban: dördü de dürüst boş kök; bindirilmiş tablo: dördü de gerçek ekran', () => {
  for (const y of YOLLAR) {
    expect('bos' in (YOL_TABANI[y] ?? {})).toBe(true);
    expect(bosKok(y)).toBeUndefined();
    expect(rnHedefi(y)).toEqual(rotalar.yollar[y]);
  }
  expect(Object.keys(yolTablosu()).sort()).toEqual([...SK_YOLLAR].sort());
});

it('yolYurut çekmece satırından gerçek ekrana iter (boş köke değil)', () => {
  const navigate = jest.fn();
  for (const y of YOLLAR) {
    expect(yolYurut(y, { navigate } as never)).toBe(true);
    expect(navigate).toHaveBeenLastCalledWith(rotalar.yollar[y]!.rota, undefined);
    expect(navigate).not.toHaveBeenCalledWith(BOS_KOK_ROTASI, expect.anything());
  }
});
