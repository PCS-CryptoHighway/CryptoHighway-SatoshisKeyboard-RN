/**
 * A-10 · sk-kabuk2 · SKYol → RN varışı: 90 vakanın 90'ı tabloda (birlesim-6 + skStreak); ekranı
 * olmayanlar gerekçeli DÜRÜST BOŞ KÖK; `yolYurut` HER yolu bir yere götürür
 * (gerçek `navigate` + modül yan etkisi ya da `SkBosKok`).
 * A-13 · sk-kayit: sayı sabit değil TABLODAN hesaplanır (taban + grup
 * kayıtları); 84 = ekran + boş kök; çift kayıt 0 (`kayitDenetimi`).
 */
jest.mock('../../src/screens/TerminalScreen/store/terminalStore', () => {
  const setActiveModule = jest.fn();
  return { useTerminalStore: { getState: () => ({ setActiveModule }) }, __setActiveModule: setActiveModule };
});

import { SK_YOLLAR } from '../../src/sk/kabuk/sozlesme';
import {
  BOS_KOK_ROTASI, YOL_TABANI, bosKok, rnHedefi, tabloyaBindir, yolEkraniVarMi, yolTablosu, yolYurut,
  type SkRnHedefi,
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

test('90/90: her SKYol vakasının tabanda ve birleşik tabloda bir cevabı var; fazlası yok', () => {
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

test('sayı TABLODAN: 90 = ekran + boş kök; her grup yolu bir boş kökü ekrana çevirir', () => {
  // Taban ölçümü (A-10, 2026-09-30): 27 gerçek ekran · 51 boş kök. Dilimler `yol.ts`e
  // yazmadığı için taban donuktur; değişirse kabuğun kendisi değişmiştir.
  // 2026-10-01 · orkestra (iOS paritesi): `onboarding` tabanda boş kök, turu A-23 grubu açar;
  // A-8 uyanışı çekmece yolu değil (dev probe) ⇒ taban yine 27 / 51.
  // RN-7 (iOS a8bb2aa0 I4-K2): +6 kabuk 2 yolu, Android'de hepsi dürüst boş kök ⇒ 27 / 57.
  // birlesim-6: +dailyQuests +4 Train, beşi de boş kök (57 → 62).
  // sk-rn-sk-streak (iOS 9a1a34fe): +skStreak tabanda boş kök (62 → 63); ilerleme grubu ekrana açar.
  // X151: +openSourceLicenses tabanda gerçek ekran (OpenSourceLicenses, kök yığın) (27 → 28).
  expect(say(YOL_TABANI)).toEqual({ ekran: 28, bos: 63 });
  // Dilimlerin açtığı yollar kendi `rotalar.ts`lerinden sayılır (tek satırlık ortak kilit yok).
  const grupYollari = Object.values(skGruplari()).flatMap(g => Object.keys(g.yollar));
  const acilan = grupYollari.filter(y => 'bos' in (YOL_TABANI[y] ?? {})).length;
  const birlesik = say(yolTablosu());
  expect(birlesik).toEqual({ ekran: 28 + acilan, bos: 63 - acilan });
  expect(birlesik.ekran + birlesik.bos).toBe(SK_YOLLAR.length);
  expect(SK_YOLLAR.length).toBe(91);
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

test('bindirme: grup yolu tabanın cevabının yerini alır, öteki 90 yol yerinde', () => {
  const t = tabloyaBindir(YOL_TABANI, { a: { yollar: { worldChat: { rota: 'SkA' } }, ekranlar: [] } });
  expect(t.worldChat).toEqual({ rota: 'SkA' });
  expect(say(t)).toEqual({ ekran: 29, bos: 62 });
  for (const y of SK_YOLLAR) if (y !== 'worldChat') expect(t[y]).toBe(YOL_TABANI[y]);
  expect(YOL_TABANI.worldChat).toHaveProperty('bos'); // taban değişmez
});

// Taban satırının boş kökü (grup kaydı ekranı açsa da tabandaki ⓘ kimliği yerinde kalır).
const tabanBos = (y: string) => {
  const t = YOL_TABANI[y];
  return t && 'bos' in t ? t : undefined;
};

test('boş kökün ⓘ kimliği iOS kökününki ve katalogda VAR (yoksa ⓘ sessizce kaybolurdu)', () => {
  const beklenen: Record<string, string | undefined> = {
    arcade: 'arcade.page', events: 'events.page', manipulation: 'manip.page', tokenLaunch: 'launch.page',
    council: 'council.page', vote: 'vote.page', hallOfChampions: 'hall.page', transparency: 'transparency.page',
    inviteGift: 'invite.page', lfk: 'lfa.page', laser: 'lfa.reflex', lsa: 'lfa.focus', mergeFall: 'mf.page',
    arenaDuel: 'arena.duel', arenaRoyale: 'arena.royale', btcFall: undefined, skPacks: 'packs.odds',
  };
  for (const [y, k] of Object.entries(beklenen)) {
    expect(tabanBos(y)).toBeDefined();
    expect(tabanBos(y)?.bilgi).toBe(k);
    if (k) expect(SkBilgiKatalog.sayfa(k)).toBeDefined();
  }
  for (const y of SK_YOLLAR) {
    for (const k of [bosKok(y)?.bilgi, tabanBos(y)?.bilgi]) if (k) expect(SkBilgiKatalog.sayfa(k)).toBeDefined();
  }
});

test('yolYurut: her yol TABLODAKİ cevabına gider — rota + params + `once`; boş kökse SkBosKok', () => {
  // Sabit ad sınanmaz: bir dilim yolu kendi `rotalar.ts`ine yazınca bu test ona göre sınar,
  // dilim bu dosyaya dokunmaz.
  const navigate = jest.fn();
  const nav = { navigate } as never;
  for (const y of SK_YOLLAR) {
    const h = yolTablosu()[y];
    const once = h && !('bos' in h) && h.once ? jest.spyOn(h as { once: () => void }, 'once') : undefined;
    expect(yolYurut(y, nav)).toBe(true);
    if (h && 'bos' in h) {
      expect(navigate).toHaveBeenLastCalledWith(BOS_KOK_ROTASI, { yol: y }); // dürüst boş kök, uydurma ekran değil
      expect(rnHedefi(y)).toBeNull();
    } else {
      expect(navigate).toHaveBeenLastCalledWith(h!.rota, h!.params);
      expect(rnHedefi(y)).toBe(h);
    }
    if (once) {
      expect(once).toHaveBeenCalledTimes(1);
      once.mockRestore();
    }
  }
  expect(navigate).toHaveBeenCalledTimes(SK_YOLLAR.length);
  expect(yolYurut('uydurma' as never, nav)).toBe(false);
});

test('taban cevapları (A-10 ölçümü; grup ezse de taban yerinde)', () => {
  expect(YOL_TABANI.wallet).toEqual({ rota: 'Profile', params: { screen: 'Wallet' } });
  expect(YOL_TABANI.privacyPolicy).toEqual({ rota: 'PrivacyPolicy' });
  expect(YOL_TABANI.fightArena).toMatchObject({ rota: 'LockScreen' });
  expect(YOL_TABANI.achievements).toHaveProperty('bos');
  expect(YOL_TABANI.council).toHaveProperty('bos');
  const signal = YOL_TABANI.signal as NonNullable<SkRnHedefi>;
  expect(signal.rota).toBe('ModuleMain');
  signal.once?.();
  expect(terminalStore.__setActiveModule).toHaveBeenLastCalledWith('signal');
});
