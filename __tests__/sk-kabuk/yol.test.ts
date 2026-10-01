/**
 * A-10 · sk-kabuk2 · SKYol → RN varışı: 78 vakanın 78'i tabloda; ekranı
 * olmayanlar gerekçeli DÜRÜST BOŞ KÖK; `yolYurut` HER yolu bir yere götürür
 * (gerçek `navigate` + modül yan etkisi ya da `SkBosKok`).
 * A-13 · sk-kayit: sayı sabit değil TABLODAN hesaplanır (taban + grup
 * kayıtları); 78 = ekran + boş kök; çift kayıt 0 (`kayitDenetimi`).
 */
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => {
  const setActiveModule = jest.fn();
  return { useTerminalStore: { getState: () => ({ setActiveModule }) }, __setActiveModule: setActiveModule };
});

import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import {
  BOS_KOK_ROTASI, YOL_TABANI, bosKok, rnHedefi, tabloyaBindir, yolEkraniVarMi, yolTablosu, yolYurut,
} from '../../src/sk/kabuk/yol';
import { SK_KABUK_ROTALARI, kayitDenetimi, skGruplari, type SkGrupRotalari } from '../../src/sk/ekranlar/kayit';
import { SkBilgiKatalog } from '../../src/sk/bilgi/SkBilgiKatalog';

const terminalStore = require('../../src/screens/TerminalScreen/store/terminalStore');

const say = (t: ReturnType<typeof yolTablosu>) => {
  let ekran = 0;
  let bos = 0;
  for (const y of SK_YOLLAR) {
    const h = t[y];
    if (h && 'bos' in h) bos++;
    else if (h) ekran++;
  }
  return { ekran, bos };
};

test('78/78: her SKYol vakasının tabanda ve birleşik tabloda bir cevabı var; fazlası yok', () => {
  expect(Object.keys(YOL_TABANI).sort()).toEqual([...SK_YOLLAR].sort());
  expect(Object.keys(yolTablosu()).sort()).toEqual([...SK_YOLLAR].sort());
});

test('eksiltme yok: her yol ya gerçek ekrana ya gerekçeli boş köke çıkar', () => {
  for (const y of SK_YOLLAR) {
    const h = yolTablosu()[y];
    expect(h).not.toBeNull(); // tabloda `null` yazılmaz
    if (h && 'bos' in h) {
      expect(h.bos.length).toBeGreaterThan(8);
      expect(yolEkraniVarMi(y)).toBe(false);
    } else {
      expect(yolEkraniVarMi(y)).toBe(true);
    }
  }
});

test('sayı TABLODAN: 78 = ekran + boş kök; her grup yolu bir boş kökü ekrana çevirir', () => {
  // Taban ölçümü (A-10, 2026-09-30): 27 gerçek ekran · 51 boş kök. Dilimler `yol.ts`e
  // yazmadığı için taban donuktur; değişirse kabuğun kendisi değişmiştir.
  expect(say(YOL_TABANI)).toEqual({ ekran: 27, bos: 51 });
  // Dilimlerin açtığı yollar kendi `rotalar.ts`lerinden sayılır (tek satırlık ortak kilit yok).
  const grupYollari = Object.values(skGruplari()).flatMap(g => Object.keys(g.yollar));
  const acilan = grupYollari.filter(y => 'bos' in (YOL_TABANI[y] ?? {})).length;
  const birlesik = say(yolTablosu());
  expect(birlesik).toEqual({ ekran: 27 + acilan, bos: 51 - acilan });
  expect(birlesik.ekran + birlesik.bos).toBe(SK_YOLLAR.length);
  expect(SK_YOLLAR.length).toBe(78);
});

test('çift kayıt 0: grup kayıtları kendi aralarında ve kabukla çakışmaz', () => {
  expect(kayitDenetimi(skGruplari(), YOL_TABANI)).toEqual([]);
  expect(SK_KABUK_ROTALARI).toContain(BOS_KOK_ROTASI);
  expect(new Set(SK_KABUK_ROTALARI).size).toBe(SK_KABUK_ROTALARI.length);
});

test('kayitDenetimi her ihlali yakalar (denetçinin kendisi kör olmasın)', () => {
  const E = () => null;
  const g = (r: Partial<SkGrupRotalari>): SkGrupRotalari => ({ yollar: {}, ekranlar: [], ...r });
  const temiz = { a: g({ yollar: { worldChat: { rota: 'SkA' } }, ekranlar: [{ ad: 'SkA', component: E }] }) };
  expect(kayitDenetimi(temiz, YOL_TABANI)).toEqual([]);
  // iki grup aynı yolu
  expect(kayitDenetimi({ ...temiz, b: g({ yollar: { worldChat: { rota: 'SkA' } } }) }, YOL_TABANI))
    .toEqual([expect.stringMatching(/^çift yol: 'worldChat'/)]);
  // iki grup aynı ekran adını
  expect(kayitDenetimi({ ...temiz, b: g({ ekranlar: [{ ad: 'SkA', component: E }] }) }, YOL_TABANI))
    .toEqual([expect.stringMatching(/^çift ekran: 'SkA'/)]);
  // grup ekranı kabuğun adını alamaz (CH · kök · boş kök)
  for (const ad of ['Activity', 'SkKok', BOS_KOK_ROTASI]) {
    expect(kayitDenetimi({ b: g({ ekranlar: [{ ad, component: E }] }) }, YOL_TABANI))
      .toEqual([expect.stringMatching(/^çift ekran:/)]);
  }
  // tabanda gerçek ekranı olan yol devralir'sız ezilemez; devralir ile geçer
  const fa = { fightArena: { rota: 'SkB' } };
  const ekB = [{ ad: 'SkB', component: E }];
  expect(kayitDenetimi({ b: g({ yollar: fa, ekranlar: ekB }) }, YOL_TABANI))
    .toEqual([expect.stringMatching(/^çift kayıt: 'fightArena' tabanda zaten 'LockScreen'/)]);
  expect(kayitDenetimi({ b: g({ yollar: fa, ekranlar: ekB, devralir: ['fightArena'] }) }, YOL_TABANI)).toEqual([]);
  expect(kayitDenetimi({ b: g({ devralir: ['wallet'] }) }, YOL_TABANI)).toEqual([expect.stringMatching(/^boş devir/)]);
  // kayıtsız rota · bilinmeyen yol
  expect(kayitDenetimi({ b: g({ yollar: { dmInbox: { rota: 'SkYok' } } }) }, YOL_TABANI))
    .toEqual([expect.stringMatching(/^kayıtsız rota: 'dmInbox'/)]);
  expect(kayitDenetimi({ b: g({ yollar: { uydurma: { rota: 'Activity' } } }) }, YOL_TABANI))
    .toEqual([expect.stringMatching(/^bilinmeyen yol: 'uydurma'/)]);
  // CH ekranına giden grup yolu kayıtlı sayılır (Profile + params gibi)
  expect(kayitDenetimi({ b: g({ yollar: { userStats: { rota: 'Profile', params: { screen: 'X' } } } }) }, YOL_TABANI))
    .toEqual([]);
});

test('bindirme: grup yolu tabanın cevabının yerini alır, öteki 77 yol yerinde', () => {
  const t = tabloyaBindir(YOL_TABANI, { a: { yollar: { worldChat: { rota: 'SkA' } }, ekranlar: [] } });
  expect(t.worldChat).toEqual({ rota: 'SkA' });
  expect(say(t)).toEqual({ ekran: 28, bos: 50 });
  for (const y of SK_YOLLAR) if (y !== 'worldChat') expect(t[y]).toBe(YOL_TABANI[y]);
  expect(YOL_TABANI.worldChat).toHaveProperty('bos'); // taban değişmez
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
