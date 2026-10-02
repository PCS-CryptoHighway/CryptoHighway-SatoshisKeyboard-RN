/**
 * A-10 · ⓘ kataloğu (kabuk aynası) ve düz dil tablosu.
 */
jest.mock('i18next', () => ({ language: 'en' }));

import i18next from 'i18next';
import { SkBilgiKatalog, bilgiCizilirMi } from '../../src/sk/bilgi/SkBilgiKatalog';
import { skT, skTf } from '../../src/sk/kabuk/dil';
import en from '../../src/sk/kabuk/dil/en.json';
import tr from '../../src/sk/kabuk/dil/tr.json';

test('katalog: manifestin her dosyası yüklü; sayfa sayısı manifestle aynı (135: kabuk 13 + boş kök grupları 93 + uyanış 29, A-8; arcade iki tarafta ortak; Server-3 packs += "Gift pack")', () => {
  expect(SkBilgiKatalog.yukluDosyalar().sort()).toEqual(SkBilgiKatalog.manifestDosyalari().sort());
  expect(SkBilgiKatalog.sayfaSayisi()).toBe(SkBilgiKatalog.beklenenSayfa());
  expect(SkBilgiKatalog.sayfaSayisi()).toBe(135);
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

test('TR: sayfa TR aynasından, yoksa EN (kayıp yok)', () => {
  const enBaslik = SkBilgiKatalog.sayfa('craft.mode')!.baslik;
  (i18next as { language: string }).language = 'tr-TR';
  const trBaslik = SkBilgiKatalog.sayfa('craft.mode')!.baslik;
  expect(trBaslik).not.toBe(enBaslik);
  expect(SkBilgiKatalog.sayfa('pill.mid')).toBeDefined();
  (i18next as { language: string }).language = 'en';
});

test('dil tablosu: EN↔TR 226/226 anahtar, 0 fark; skT varsayılana düşer; %d', () => {
  const e = Object.keys(en), t = Object.keys(tr);
  // 220 (A-10) + 3 Pro piyasa/birim (`sk.pil.paxg` · `sk.pil.key` · `sk.birim.p1x`) + 3 boş kök durumu (`sk.m3.durum.*`).
  expect(e).toHaveLength(226);
  expect(skT('sk.m3.durum.offline', 'X')).toBe('OFFLINE · NOT CONNECTED');
  expect(e.sort()).toEqual(t.sort());
  expect(skT('sk.bar.guide', 'X')).toBe('GUIDE');
  expect(skT('sk.olmayan.anahtar', 'varsayılan')).toBe('varsayılan');
  expect(skTf('activity.live.online', '%d ONLINE', 7)).toBe('7 ONLINE');
  (i18next as { language: string }).language = 'tr';
  expect(skT('sk.pending.title', 'SEALED')).toBe('MÜHÜRLÜ');
  (i18next as { language: string }).language = 'en';
});
