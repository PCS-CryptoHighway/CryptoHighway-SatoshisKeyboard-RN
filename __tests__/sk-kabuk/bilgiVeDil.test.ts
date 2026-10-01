/**
 * A-10 · ⓘ kataloğu (kabuk aynası) ve düz dil tablosu.
 */
jest.mock('i18next', () => ({ language: 'en' }));

import i18next from 'i18next';
import { SkBilgiKatalog, bilgiCizilirMi } from '../../src/sk/bilgi/SkBilgiKatalog';
import { skT, skTf } from '../../src/sk/kabuk/dil';
import en from '../../src/sk/kabuk/dil/en.json';
import tr from '../../src/sk/kabuk/dil/tr.json';

test('katalog: manifestin her dosyası yüklü; sayfa sayısı manifestle aynı (52: kabuk 13 + uyanış 39, A-8)', () => {
  expect(SkBilgiKatalog.yukluDosyalar().sort()).toEqual(SkBilgiKatalog.manifestDosyalari().sort());
  expect(SkBilgiKatalog.sayfaSayisi()).toBe(SkBilgiKatalog.beklenenSayfa());
  expect(SkBilgiKatalog.sayfaSayisi()).toBe(52);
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

test('dil tablosu: EN↔TR 220/220 anahtar, 0 fark; skT varsayılana düşer; %d', () => {
  const e = Object.keys(en), t = Object.keys(tr);
  expect(e).toHaveLength(220);
  expect(e.sort()).toEqual(t.sort());
  expect(skT('sk.bar.guide', 'X')).toBe('GUIDE');
  expect(skT('sk.olmayan.anahtar', 'varsayılan')).toBe('varsayılan');
  expect(skTf('activity.live.online', '%d ONLINE', 7)).toBe('7 ONLINE');
  (i18next as { language: string }).language = 'tr';
  expect(skT('sk.pending.title', 'SEALED')).toBe('MÜHÜRLÜ');
  (i18next as { language: string }).language = 'en';
});
