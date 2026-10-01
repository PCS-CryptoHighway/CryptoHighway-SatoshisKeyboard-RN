/**
 * A-10 · sk-kabuk2 · SKYol → RN varışı: 78 vakanın 78'i tabloda; ekranı
 * olmayanlar gerekçeli DÜRÜST BOŞ KÖK; `yolYurut` HER yolu bir yere götürür
 * (gerçek `navigate` + modül yan etkisi ya da `SkBosKok`).
 */
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => {
  const setActiveModule = jest.fn();
  return { useTerminalStore: { getState: () => ({ setActiveModule }) }, __setActiveModule: setActiveModule };
});

import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import { BOS_KOK_ROTASI, YOL_TABLOSU, bosKok, rnHedefi, yolEkraniVarMi, yolYurut } from '../../src/sk/kabuk/yol';
import { SkBilgiKatalog } from '../../src/sk/bilgi/SkBilgiKatalog';

const terminalStore = require('../../src/screens/TerminalScreen/store/terminalStore');

test('78/78: her SKYol vakasının tabloda bir cevabı var; fazlası yok', () => {
  const tablo = Object.keys(YOL_TABLOSU).sort();
  expect(tablo).toEqual([...SK_YOLLAR].sort());
});

test('eksiltme yok: her yol ya gerçek ekrana ya gerekçeli boş köke çıkar; sayılar ölçülür', () => {
  let ekran = 0;
  let bos = 0;
  for (const y of SK_YOLLAR) {
    const h = YOL_TABLOSU[y];
    expect(h).not.toBeNull(); // tabloda `null` yazılmaz
    if (h && 'bos' in h) {
      expect(h.bos.length).toBeGreaterThan(8);
      expect(yolEkraniVarMi(y)).toBe(false);
      bos++;
    } else {
      expect(yolEkraniVarMi(y)).toBe(true);
      ekran++;
    }
  }
  // Ölçüm (2026-09-30): RN'de 78 yolun 27'si gerçek ekran, 51'i boş kök.
  // Sayı değişirse bir ekran doğmuş ya da silinmiştir — bu satır o günü görünür kılar.
  // 2026-10-01 · A-8: `onboarding` → `SkUyanis` (uyanış doğdu) ⇒ 28 / 50.
  expect([ekran, bos]).toEqual([28, 50]);
});

test('boş kökün ⓘ kimliği iOS kökününki ve katalogda VAR (yoksa ⓘ sessizce kaybolurdu)', () => {
  const beklenen: Record<string, string | undefined> = {
    arcade: 'arcade.page', events: 'events.page', manipulation: 'manip.page', tokenLaunch: 'launch.page',
    council: 'council.page', vote: 'vote.page', hallOfChampions: 'hall.page', transparency: 'transparency.page',
    inviteGift: 'invite.page', lfk: 'lfa.page', laser: 'lfa.reflex', lsa: 'lfa.focus', mergeFall: 'mf.page',
    arenaDuel: 'arena.duel', arenaRoyale: 'arena.royale', btcFall: undefined, skPacks: 'packs.odds',
  };
  for (const [y, k] of Object.entries(beklenen)) {
    expect(bosKok(y)?.bilgi).toBe(k);
    if (k) expect(SkBilgiKatalog.sayfa(k)).toBeDefined();
  }
  for (const y of SK_YOLLAR) {
    const k = bosKok(y)?.bilgi;
    if (k) expect(SkBilgiKatalog.sayfa(k)).toBeDefined();
  }
});

test('yolYurut: rota + params + modül yan etkisi; ekranı olmayan yol boş köke itilir', () => {
  const navigate = jest.fn();
  const nav = { navigate } as never;
  expect(yolYurut('wallet', nav)).toBe(true);
  expect(navigate).toHaveBeenLastCalledWith('Profile', { screen: 'Wallet' });
  expect(yolYurut('signal', nav)).toBe(true);
  expect(terminalStore.__setActiveModule).toHaveBeenLastCalledWith('signal');
  expect(navigate).toHaveBeenLastCalledWith('ModuleMain', undefined);
  expect(yolYurut('fightArena', nav)).toBe(true);
  expect(navigate.mock.calls.at(-1)?.[0]).toBe('LockScreen');
  expect(yolYurut('achievements', nav)).toBe(true); // RN'de ekran yok: dürüst boş kök, uydurma ekran değil
  expect(navigate).toHaveBeenLastCalledWith(BOS_KOK_ROTASI, { yol: 'achievements' });
  expect(yolYurut('lfk', nav)).toBe(true);
  expect(navigate).toHaveBeenLastCalledWith(BOS_KOK_ROTASI, { yol: 'lfk' });
  expect(yolYurut('uydurma' as never, nav)).toBe(false);
  expect(rnHedefi('privacyPolicy')).toEqual({ rota: 'PrivacyPolicy' });
  expect(rnHedefi('council')).toBeNull();
});
