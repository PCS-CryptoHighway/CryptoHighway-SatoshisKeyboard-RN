/**
 * Piyasa sayı biçimi (A-25) — iOS `SKPiyasaBicim` + `SKStrikeBicim` tablosu.
 * Yuvarlama kuralı: işaret ve renk YUVARLANMIŞ değerden; "−$0.00" doğmaz.
 */
import * as B from '../bicim';
import { isaretli, metin } from '../../para/sanalDolar';

const E = '−';

// Sanal $ tutarı bu dosyada DEĞİL (KARAR 52 R1): tek modül, `dil` zorunlu.
// Eski `−` (U+2212) eksi ve sıfırda işaretsiz `isaretliDolar` kuralla değişti:
// eksi ASCII `-`, işaretli sıfır `+$0.00` (SANAL-DOLAR-ISTEMCI-KURALI.md).
describe('sanal $ (piyasa yüzeyleri tek modülden)', () => {
  it.each([
    [1234.5, '$1,234.50', '$1.234,50'],
    [0, '$0.00', '$0,00'],
    [-0.004, '$0.00', '$0,00'],
    [-0.005, '-$0.01', '-$0,01'],
    [0.0049, '$0.00', '$0,00'],
    [-1234567.891, '-$1,234,567.89', '-$1.234.567,89'],
  ])('metin(%p) = %p · %p', (n, en, tr) => {
    expect(metin(n, 'en')).toBe(en);
    expect(metin(n, 'tr')).toBe(tr);
  });

  it.each([
    [12.345, '+$12.35', '+$12,35'],
    [-12.344, '-$12.34', '-$12,34'],
    [-0.004, '+$0.00', '+$0,00'],
    [0, '+$0.00', '+$0,00'],
  ])('isaretli(%p) = %p · %p', (n, en, tr) => {
    expect(isaretli(n, 'en')).toBe(en);
    expect(isaretli(n, 'tr')).toBe(tr);
  });

  it('piyasa bicim para işlevi taşımaz (tek kaynak)', () => {
    expect('dolar' in B).toBe(false);
    expect('isaretliDolar' in B).toBe(false);
  });
});

describe('yüzde (oran girdisi)', () => {
  it.each([
    [0.052, '+5.2%'],
    [-0.0004, '0.0%'],
    [-0.12, `${E}12.0%`],
    [0, '0.0%'],
  ])('oranYuzde(%p) = %p', (o, beklenen) => expect(B.oranYuzde(o)).toBe(beklenen));
  it('iki basamak (makas)', () => expect(B.oranYuzde(0.01234, 2)).toBe('+1.23%'));
});

describe('fiyat (fmtPrice: küçüldükçe basamak artar)', () => {
  it.each([
    [1234.5678, '1,234.57'],
    [12.34567, '12.346'],
    [0.123456, '0.1235'],
    [0.00345678, '0.003457'],
    [0.0000345678, '0.00003457'],
  ])('fiyat(%p) = %p', (p, beklenen) => expect(B.fiyat(p)).toBe(beklenen));
  it('dolarFiyat ve ticker', () => {
    expect(B.dolarFiyat(0.0000345678)).toBe('$0.00003457');
    expect(B.ticker('HASH')).toBe('$HASH');
  });
});

describe('adet · bps · kaldıraç · önce · saat', () => {
  it('adet: ≥100 bir basamak, küçükse iki', () => {
    expect(B.adet(1234.56)).toBe('1,234.6');
    expect(B.adet(12.345)).toBe('12.35');
  });
  it('bps', () => {
    expect(B.bps(100)).toBe('1%');
    expect(B.bps(150)).toBe('1.5%');
    expect(B.bps(1000)).toBe('10%');
  });
  it('kaldıraç', () => expect(B.kaldirac(1)).toBe('1.0×'));
  it.each([
    [4, '4s'],
    [240, '4m'],
    [3600 + 8 * 60, '1h 08m'],
    [3 * 86400 + 5, '3d'],
    [-5, '0s'],
  ])('once(%p) = %p', (sn, beklenen) => expect(B.once(sn)).toBe(beklenen));
  it('saat UTC', () => expect(B.saat(new Date('2026-10-01T07:05:09.123Z'))).toBe('07:05'));
  it('tarih: kesirli ve düz ISO; bozuk → null', () => {
    expect(B.tarih('2026-10-01T07:05:09.123Z')?.getTime()).toBe(Date.UTC(2026, 9, 1, 7, 5, 9, 123));
    expect(B.tarih('2026-10-01T07:05:09Z')?.getTime()).toBe(Date.UTC(2026, 9, 1, 7, 5, 9));
    expect(B.tarih('bozuk')).toBeNull();
    expect(B.tarih(null)).toBeNull();
  });
  it('yön yuvarlanmış değerden', () => {
    expect(B.yon(-0.004)).toBe(0);
    expect(B.yon(-0.005)).toBe(-1);
    expect(B.oranYonu(0.0004)).toBe(0);
    expect(B.oranYonu(0.0006)).toBe(1);
  });
});
