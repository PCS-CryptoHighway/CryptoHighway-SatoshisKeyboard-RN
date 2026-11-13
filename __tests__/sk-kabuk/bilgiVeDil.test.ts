/**
 * A-10 · ⓘ kataloğu (kabuk aynası) ve düz dil tablosu.
 */
jest.mock('i18next', () => ({ language: 'en' }));

import i18next from 'i18next';
import { SkBilgiKatalog, bilgiCizilirMi } from '../../src/sk/bilgi/SkBilgiKatalog';
import { skT, skTf } from '../../src/sk/kabuk/dil';
import en from '../../src/sk/kabuk/dil/en.json';
import tr from '../../src/sk/kabuk/dil/tr.json';
import ayna from '../../src/sk/bilgi/AYNA.json';

test('katalog: manifestin her dosyası yüklü; sayfa sayısı manifestle aynı (153: 135 + RN-7 kabuk 2 kökleri inventory 6 · boards 4 · notify 1 + sk-rn-sk-streak streak 3 · trial 3 + sk-rn-streak-2 week 1 + Blok 158 ch 18 = 171 + RN X85 train 25 = 196)', () => {
  expect(SkBilgiKatalog.yukluDosyalar().sort()).toEqual(SkBilgiKatalog.manifestDosyalari().sort());
  expect(SkBilgiKatalog.sayfaSayisi()).toBe(SkBilgiKatalog.beklenenSayfa());
  expect(SkBilgiKatalog.sayfaSayisi()).toBe(196);
});

test("TR onay kapısı (iOS ayna.py `tr_onayli`): Server bekleyen grubun TR'si aynada YOK, TR oyuncu EN okur", () => {
  // Kapı manifestten okunur: `trBekleyen` = Server `info/index.json` › tr.bekleyen.
  // RN-7 (Server f772947a): packs · wallet bekliyordu. RN-8 (Server 935f55a2, TR onayı 4): bekleyen boş,
  // packs · wallet TR aynaya girdi → TR oyuncu TR okur.
  const bekleyen = (ayna as { trBekleyen: string[] }).trBekleyen;
  for (const d of bekleyen) expect(SkBilgiKatalog.manifestDosyalari()).not.toContain(d);
  expect(bekleyen).toEqual([]);
  expect(SkBilgiKatalog.manifestDosyalari()).toContain('icerik-tr/packs.icerik.tr.json');
  expect(SkBilgiKatalog.manifestDosyalari()).toContain('icerik-tr/wallet.icerik.tr.json');
  const enOdds = SkBilgiKatalog.sayfa('packs.odds')!.baslik;
  const enMid = SkBilgiKatalog.sayfa('pill.mid')!.nasil;
  (i18next as { language: string }).language = 'tr-TR';
  expect(SkBilgiKatalog.sayfa('packs.odds')!.baslik).not.toBe(enOdds);
  // pill.mid TR'si `bekleyen` blokta (yazan onaylamaz) → TR'de EN.
  expect(SkBilgiKatalog.sayfa('pill.mid')!.nasil).toEqual(enMid);
  (i18next as { language: string }).language = 'en';
});

test('beş pilin ⓘ kimliği katalogda; olmayan kimlik ÇİZİLMEZ', () => {
  for (const k of ['craft.mode', 'pill.mid', 'pill.kb', 'pill.sig', 'pro.market']) {
    expect(bilgiCizilirMi(k)).toBe(true);
    const s = SkBilgiKatalog.sayfa(k)!;
    expect(s.baslik.length).toBeGreaterThan(0);
    expect(s.nedir.length).toBeGreaterThan(0);
  }
  expect(bilgiCizilirMi('uydurma.kimlik')).toBe(false);
  expect(SkBilgiKatalog.sayfa('uydurma.kimlik')).toBeUndefined();
});

test('Train ⓘ (RN X85, Server X77): P01–P18 ders sayfaları iki dilde katalogda, ayrı TR baytı, inşaatçı alanı yok', () => {
  const dersler = Array.from({ length: 18 }, (_, i) => `train.ders.p${String(i + 1).padStart(2, '0')}`);
  for (const k of dersler) expect(bilgiCizilirMi(k)).toBe(true);
  const enBaslik = SkBilgiKatalog.sayfa('train.page')!.nedir;
  (i18next as { language: string }).language = 'tr-TR';
  expect(SkBilgiKatalog.sayfa('train.page')!.nedir).not.toBe(enBaslik);
  for (const k of dersler) expect(SkBilgiKatalog.sayfa(k)).not.toHaveProperty('kararRef');
  (i18next as { language: string }).language = 'en';
});

test('TR: sayfa TR aynasından, yoksa EN (kayıp yok)', () => {
  const enBaslik = SkBilgiKatalog.sayfa('craft.mode')!.baslik;
  (i18next as { language: string }).language = 'tr-TR';
  const trBaslik = SkBilgiKatalog.sayfa('craft.mode')!.baslik;
  expect(trBaslik).not.toBe(enBaslik);
  expect(SkBilgiKatalog.sayfa('pill.mid')).toBeDefined();
  (i18next as { language: string }).language = 'en';
});

test('dil tablosu: EN↔TR 235/235 anahtar, 0 fark; skT varsayılana düşer; %d', () => {
  const e = Object.keys(en), t = Object.keys(tr);
  // 220 (A-10) + 3 Pro piyasa/birim (`sk.pil.paxg` · `sk.pil.key` · `sk.birim.p1x`) + 3 boş kök durumu (`sk.m3.durum.*`)
  // + 2 iOS TF 2009 K1 (`sk.m3.durum.soruluyor` · `sk.m3.durum.acik`, RN-8)
  // + 1 D-a çekmece satırı (`sk.cekmece.daily.quests`; `streak.quests` kalır, eksiltme yok).
  // + 3 deneme çipi (`sk.bar.trial` · `.aria` · `.ends`; iOS 267 kabuk aynası, birleşim 1022).
  // + 2 durum satırı (`sk.m3.durum.istekReddi` · `sk.m3.durum.sinirli`; iOS 2a9a72b2 kabuk aynası, RN X40).
  expect(e).toHaveLength(235); // X151: + sk.cekmece.licenses (Server adayı, Onay 278)
  expect(skT('sk.cekmece.daily.quests', 'X')).toBe('DAILY QUESTS');
  expect(skT('sk.cekmece.streak.quests', 'X')).toBe('STREAK & QUESTS');
  expect(skT('sk.m3.durum.offline', 'X')).toBe('OFFLINE · NOT CONNECTED');
  expect(e.sort()).toEqual(t.sort());
  expect(skT('sk.bar.guide', 'X')).toBe('GUIDE');
  expect(skT('sk.olmayan.anahtar', 'varsayılan')).toBe('varsayılan');
  expect(skTf('activity.live.online', '%d ONLINE', 7)).toBe('7 ONLINE');
  (i18next as { language: string }).language = 'tr';
  expect(skT('sk.pending.title', 'SEALED')).toBe('MÜHÜRLÜ');
  (i18next as { language: string }).language = 'en';
});
