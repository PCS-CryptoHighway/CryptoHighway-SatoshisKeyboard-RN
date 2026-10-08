/**
 * A-15 · saf kurallar — iOS `PasswordPolicy` · `ZeroLaw` · `formatToShortNumber`.
 */
import {
  bildirilen,
  kelimeMi,
  kisaSayi,
  kisaSayiMetin,
  kisaTarih,
  sayiYaDa,
  sifreDugmesiKapali,
  sifreKurali,
  sira,
  SIFIR,
  tumZamanSkoru,
  uyusmazlik,
} from '../kurallar';

describe('şifre kuralı (iOS PasswordPolicy, ASCII)', () => {
  it('kurtarmanın dört kuralı ayrı ayrı ölçülür', () => {
    expect(sifreKurali('abcd123!')).toMatchObject({ hasMinimumLength: true, hasBothCases: false, meetsServerPolicy: false });
    expect(sifreKurali('Abcd123!').meetsServerPolicy).toBe(true);
    expect(sifreKurali('Abcdefg1').hasSpecialCharacter).toBe(false);
  });
  it('Unicode harf/rakam ASCII sayılmaz: "ç" küçük harf DEĞİL ama özel karakterdir (sunucu da öyle sayar)', () => {
    const k = sifreKurali('ÇÇÇÇçççç1A');
    expect(k.hasBothCases).toBe(false); // yalnız A büyük, ASCII küçük yok
    expect(k.hasSpecialCharacter).toBe(true);
    expect(sifreKurali('Abcdefg٣').hasDigit).toBe(false);
  });
  it('düğme: eşik min 8 (6 değil) · uyuşmazlık · boş alan', () => {
    expect(sifreDugmesiKapali({ mevcut: 'x', yeni: 'abcdefg', tekrar: 'abcdefg' })).toBe(true);
    expect(sifreDugmesiKapali({ mevcut: 'x', yeni: 'abcdefgh', tekrar: 'abcdefgh' })).toBe(false);
    expect(sifreDugmesiKapali({ mevcut: '', yeni: 'abcdefgh', tekrar: 'abcdefgh' })).toBe(true);
    expect(sifreDugmesiKapali({ mevcut: 'x', yeni: 'abcdefgh', tekrar: 'abcdefgX' })).toBe(true);
  });
  it('uyuşmazlık tekrar alanı boşken yok', () => {
    expect(uyusmazlik('abc', '')).toBe(false);
    expect(uyusmazlik('abc', 'ab')).toBe(true);
  });
});

describe('sıfır yasası (iOS ZeroLaw)', () => {
  it('sırasız kariyer UNSEALED, sıra #n', () => {
    expect(sira(null)).toBe(SIFIR.unsealed);
    expect(sira(0)).toBe(SIFIR.unsealed);
    expect(sira(7)).toBe('#7');
  });
  it('skor: sıfırdan farklı rakam yoksa kelime ("-", "0", "0.0K")', () => {
    expect(sayiYaDa(tumZamanSkoru(null, 'en'), SIFIR.unmarked)).toBe(SIFIR.unmarked);
    expect(sayiYaDa(kisaSayiMetin('0', 'en'), SIFIR.unmarked)).toBe(SIFIR.unmarked);
    expect(sayiYaDa(kisaSayiMetin('1500', 'en'), SIFIR.unmarked)).toBe('1.5K');
  });
  it('isWord iOS gibi: ilk karakter rakam değilse kelime (#7 dahil)', () => {
    expect(kelimeMi('UNSEALED')).toBe(true);
    expect(kelimeMi('#7')).toBe(true);
    expect(kelimeMi('1.5K')).toBe(false);
  });
  it('bildirilen: değer yoksa "—"', () => {
    expect(bildirilen(null)).toBe('—');
    expect(bildirilen(120)).toBe('120');
  });
});

describe('kısa sayı (iOS formatToShortNumber, floor)', () => {
  it.each([
    [999, '999'],
    [1000, '1K'],
    [1500, '1.5K'],
    [1999999, '1.9M'], // half-up "2.0M" YANLIŞ — yapılmamış işin kredisi
    [2000000, '2M'],
    [123456789, '123.4M'],
    [0.29, '0.29'],
    [12.345, '12.34'],
    [NaN, '0'],
  ])('%p → %p', (n, beklenen) => {
    expect(kisaSayi(n, 'en')).toBe(beklenen);
  });
  it('metin girişi: boş "0", sayı değilse ham', () => {
    expect(kisaSayiMetin('', 'en')).toBe('0');
    expect(kisaSayiMetin('abc', 'en')).toBe('abc');
    expect(kisaSayiMetin(' 2500 ', 'en')).toBe('2.5K');
    // TR (KARAR 52 i): aynı rakam, TR ayraç ve kademe harfi.
    expect(kisaSayiMetin(' 2500 ', 'tr')).toBe('2,5\u00A0B');
    expect(kisaSayi(1_999_999, 'tr')).toBe('1,9\u00A0Mn');
    expect(tumZamanSkoru('0.29', 'tr')).toBe('0,29');
  });
});

describe('kısa tarih (iOS DateFormatter .medium)', () => {
  it('ISO8601 biçimlenir, çözülemeyen ham döner', () => {
    expect(kisaTarih('2026-09-03T12:00:00.000Z', 'en-US')).toMatch(/Sep 3, 2026/);
    expect(kisaTarih('dün', 'en-US')).toBe('dün');
  });
});
