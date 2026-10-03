/**
 * KARAR 55 · paket hata/KEYS cümleleri SEÇİLİ dilde (iOS `SKPaketHatasi.metin`,
 * `SKPaketMetin.keysKaynak` · `keysKapali`). Cümleler `dil/*.json`dan (iOS
 * `SKPaket.strings` aynası); burada yalnız seçim ve birleştirme ölçülür.
 */
const mockDil = { language: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.language;
  },
  t: (k: string) => k,
}));

import en from '../dil/en.json';
import tr from '../dil/tr.json';
import { hataMetni, keysKaynakMetni } from '../dil';

const E = en as Record<string, string>;
const T = tr as Record<string, string>;

afterEach(() => {
  mockDil.language = 'en';
});

describe('KEYS kaynak satırı — keysEarnable iki hâl', () => {
  it('EN', () => {
    expect(keysKaynakMetni(true)).toBe(E['paket.keys.kaynak.kazanilir']);
    expect(keysKaynakMetni(false)).toBe(E['paket.keys.kaynak.kazanilmaz']);
    expect(keysKaynakMetni(true)).not.toBe(keysKaynakMetni(false));
  });
  it('TR', () => {
    mockDil.language = 'tr';
    expect(keysKaynakMetni(true)).toBe(T['paket.keys.kaynak.kazanilir']);
    expect(keysKaynakMetni(false)).toBe(T['paket.keys.kaynak.kazanilmaz']);
  });
});

describe('409 PACK_CURRENCY_CLOSED — sunucunun cümlesi seçili dilde, yoksa istemci kopyası', () => {
  it('EN: sunucu `message` (= details.en yoksa) aynen', () => {
    expect(hataMetni({ tur: 'paraKapali', en: 'Sunucu EN cümlesi' })).toBe('Sunucu EN cümlesi');
  });
  it('TR: Server details.tr yazmıyorsa EN mesaj DEĞİL, TR istemci kopyası (iOS ile aynı)', () => {
    mockDil.language = 'tr';
    expect(hataMetni({ tur: 'paraKapali', en: 'Sunucu EN cümlesi' })).toBe(
      `${T['paket.hata.keysKapali']} ${T['paket.keys.kaynak.kazanilmaz']}`,
    );
    expect(hataMetni({ tur: 'paraKapali', en: 'x', tr: 'Sunucu TR' })).toBe('Sunucu TR');
  });
  it('hiç cümle yoksa: önek + kazanılmaz satırı (Server keysKapali() birleştirmesi)', () => {
    expect(hataMetni({ tur: 'paraKapali' })).toBe(`${E['paket.hata.keysKapali']} ${E['paket.keys.kaynak.kazanilmaz']}`);
  });
});

describe('yeni ret kodlarının kendi satırı (ulaşılamadı DEĞİL)', () => {
  it.each([
    [{ tur: 'yetersiz', para: 'keys' } as const, 'paket.hata.keys'],
    [{ tur: 'hediyeKullanildi' } as const, 'paket.hata.hediyeKullanildi'],
    [{ tur: 'hediyeYalnizKozmetik' } as const, 'paket.hata.hediyeKozmetik'],
  ])('%j → %s', (h, anahtar) => {
    expect(hataMetni(h)).toBe(E[anahtar]);
    expect(hataMetni(h)).not.toBe(E['sk.paket.hata.ag']);
    mockDil.language = 'tr';
    expect(hataMetni(h)).toBe(T[anahtar]);
  });
});
