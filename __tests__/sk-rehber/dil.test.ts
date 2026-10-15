/** A-23 · Rehber dili: oyun dili (i18next) seçer; anahtar yoksa anahtarın kendisi; TR büyük harf İ. */
const mockDil = { language: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));

import { A, buyuk, metin, rT } from '../../src/sk/ekranlar/rehber/dil';

afterEach(() => {
  mockDil.language = 'en';
});

test('EN/TR tablodan; TR\'de olmayan EN\'e, ikisinde de olmayan anahtarın kendisine düşer', () => {
  expect(rT('chrome.tutorials')).toBe('Tutorials');
  expect(rT(A('Get Started'))).toBe('Get Started');
  mockDil.language = 'tr-TR';
  expect(rT('chrome.tutorials')).toBe('Rehberler');
  expect(rT(A('Get Started'))).toBe('Başla'); // KARAR 92 (iOS Blok 224 S15 · RN 233 R043)
  expect(rT('Next')).toBe('Next'); // iOS: LocalizedStringKey anahtarsız → birebir
});

test('düz dize birebir basılır (kanonik ad çevrilmez)', () => {
  mockDil.language = 'tr';
  expect(metin('Primal Ancient')).toBe('Primal Ancient');
  expect(metin(A('common.skip'))).toBe('Atla');
});

test('.bolum büyütmesi oyun diline duyarlı: TR i → İ, ı → I', () => {
  mockDil.language = 'tr';
  expect(buyuk('ipuçları ışık')).toBe('İPUÇLARI IŞIK');
  mockDil.language = 'en';
  expect(buyuk('tips')).toBe('TIPS');
});
