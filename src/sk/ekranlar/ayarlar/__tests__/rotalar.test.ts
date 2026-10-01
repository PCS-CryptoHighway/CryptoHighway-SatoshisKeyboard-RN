/**
 * A-15 · rota kaydı (A-13 kancası): dört yol, dört ekran; bugün dördü de
 * `yol.ts`te dürüst boş kök (A-13 birleşmeden ortak dosyaya dokunulmadı);
 * kayıt tabloya bindirilince dördü gerçek ekrana çıkar, sayım 31/47 olur.
 */
jest.mock('../../../../screens/TerminalScreen/store/terminalStore', () => ({
  useTerminalStore: { getState: () => ({ setActiveModule: jest.fn() }) },
}));
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import { SK_YOLLAR } from '../../../kabuk/sozlesme';
import { BOS_KOK_ROTASI, YOL_TABLOSU, bosKok } from '../../../kabuk/yol';
import { AYARLAR_ROTALARI } from '../rotalar';

const YOLLAR = ['notificationsSettings', 'graphicsSettings', 'updatePassword', 'userStats'];

it('dört yol: ANDROID-PARITE §1.3 #40–43, hepsi SKYol vakası', () => {
  expect(Object.keys(AYARLAR_ROTALARI.yollar).sort()).toEqual([...YOLLAR].sort());
  for (const y of YOLLAR) expect(SK_YOLLAR).toContain(y);
});

it('her yolun rotası tam bir ekran kaydına karşılık gelir; adlar tekil ve Sk önekli', () => {
  const adlar = AYARLAR_ROTALARI.ekranlar.map(e => e.ad);
  expect(new Set(adlar).size).toBe(adlar.length);
  for (const h of Object.values(AYARLAR_ROTALARI.yollar)) expect(adlar).toContain(h!.rota);
  expect(Object.values(AYARLAR_ROTALARI.yollar).map(h => h!.rota).sort()).toEqual([...adlar].sort());
  for (const a of adlar) {
    expect(a).toMatch(/^Sk[A-Z]/);
    expect(a).not.toBe(BOS_KOK_ROTASI);
  }
  for (const e of AYARLAR_ROTALARI.ekranlar) expect(typeof e.component).toBe('function');
});

it('bugün (A-13 öncesi) dördü de yol.ts’te dürüst boş kök; ortak dosya değişmedi', () => {
  for (const y of YOLLAR) expect(bosKok(y as never)).toBeDefined();
});

it('A-13 bindirmesi: dört yol gerçek ekrana çıkar → 31 ekran / 47 boş kök, hiçbiri iki kez değil', () => {
  const bindirilmis = { ...YOL_TABLOSU, ...AYARLAR_ROTALARI.yollar };
  expect(Object.keys(bindirilmis).sort()).toEqual([...SK_YOLLAR].sort());
  let ekran = 0;
  let bos = 0;
  for (const y of SK_YOLLAR) {
    const h = bindirilmis[y];
    if (h && 'bos' in h) bos++;
    else ekran++;
  }
  expect([ekran, bos]).toEqual([31, 47]);
});
