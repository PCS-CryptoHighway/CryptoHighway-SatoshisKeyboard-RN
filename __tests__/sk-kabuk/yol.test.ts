/**
 * A-10 · SKYol → RN rotası: 60 vakanın 60'ı tabloda; `null` olanlar gerekçeli;
 * `yolYurut` gerçek `navigate` çağrısını ve modül yan etkisini yapar.
 */
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => {
  const setActiveModule = jest.fn();
  return { useTerminalStore: { getState: () => ({ setActiveModule }) }, __setActiveModule: setActiveModule };
});

import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import { YOL_TABLOSU, rnHedefi, yolHazirMi, yolYurut } from '../../src/sk/kabuk/yol';

const terminalStore = require('../../src/screens/TerminalScreen/store/terminalStore');

test('60/60: her SKYol vakasının tabloda bir cevabı var; fazlası yok', () => {
  const tablo = Object.keys(YOL_TABLOSU).sort();
  expect(tablo).toEqual([...SK_YOLLAR].sort());
});

test('`yok` olan her satır gerekçe taşır; hazır sayısı ölçülür', () => {
  let hazir = 0;
  for (const y of SK_YOLLAR) {
    const h = YOL_TABLOSU[y];
    expect(h).not.toBeNull(); // tabloda `null` yazılmaz: `yok` gerekçe taşır
    const yok = !!h && 'yok' in h;
    if (h && 'yok' in h) expect(h.yok.length).toBeGreaterThan(8);
    else hazir++;
    expect(yolHazirMi(y)).toBe(!yok);
  }
  // Ölçüm (2026-09-28): RN 1.3'te 60 yolun 27'si gidilebilir. Sayı değişirse
  // bir ekran doğmuş ya da silinmiştir — bu satır o günü görünür kılar.
  // 2026-10-01 · A-8: `onboarding` → `SkUyanis` (uyanış doğdu) ⇒ 28.
  expect(hazir).toBe(28);
});

test('yolYurut: rota + params + modül yan etkisi', () => {
  const navigate = jest.fn();
  const nav = { navigate } as never;
  expect(yolYurut('wallet', nav)).toBe(true);
  expect(navigate).toHaveBeenLastCalledWith('Profile', { screen: 'Wallet' });
  expect(yolYurut('signal', nav)).toBe(true);
  expect(terminalStore.__setActiveModule).toHaveBeenLastCalledWith('signal');
  expect(navigate).toHaveBeenLastCalledWith('ModuleMain', undefined);
  expect(yolYurut('fightArena', nav)).toBe(true);
  expect(navigate.mock.calls.at(-1)?.[0]).toBe('LockScreen');
  expect(yolYurut('achievements', nav)).toBe(false); // RN'de yok: gidilmez, uydurulmaz
  expect(rnHedefi('privacyPolicy')).toEqual({ rota: 'PrivacyPolicy' });
});
