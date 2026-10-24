/**
 * TR para girişi: ondalık virgül (RN Blok 450, 2026-10-24). TR klavyenin ondalık tuşu `,`
 * basar; `replace(/[^0-9.]/g,'')` virgülü siler ve "12,5" → "125" olur (on kat emir).
 * Bütün oyuncu/admin ondalık girdileri `girdiKanonik` / `girdiSayisi`'nden geçer
 * (iOS `SKTerminalDurumu.sayi` ikizi): son ayraç ondalıktır, öncekiler binliktir.
 */
import fs from 'fs';
import path from 'path';
import { girdiKanonik, girdiSayisi } from '../../src/sk/terminal/bicim';
import { sanitizePriceInput } from '../../src/screens/MarketScreen/Action/OrderInput';
import { useOpenOrderStore } from '../../src/store/openOrderStore';
import { sanitizeNumberInput } from '../../src/screens/Admin/Caravan/CaravanAdminShared';
import { sanitizeNumberInput as sinyalSayisi } from '../../src/screens/Admin/Signals/SignalEditorScreen';

describe('girdiSayisi · TR ondalık virgül', () => {
  it('"12,5" → 12.5 · "1.234,5" → 1234.5 · "12.5" → 12.5', () => {
    expect(girdiSayisi('12,5')).toBe(12.5);
    expect(girdiSayisi('1.234,5')).toBe(1234.5);
    expect(girdiSayisi('12.5')).toBe(12.5);
  });
  it('boş ve yalnız ayraç sayı değildir', () => {
    expect(girdiSayisi('')).toBeNull();
    expect(girdiSayisi(',')).toBeNull();
    expect(girdiSayisi('.')).toBeNull();
  });
});

describe('girdiKanonik · yazarken kanonik metin', () => {
  it('virgül ondalığı noktaya döner, binlik ayraç düşer', () => {
    expect(girdiKanonik('12,5')).toBe('12.5');
    expect(girdiKanonik('1.234,5')).toBe('1234.5');
    expect(girdiKanonik('1,234.5')).toBe('1234.5');
    expect(girdiKanonik('12.5')).toBe('12.5');
  });
  it('yazım ortası korunur: sondaki ayraç ve sıfırlar', () => {
    expect(girdiKanonik('12,')).toBe('12.');
    expect(girdiKanonik('12,0')).toBe('12.0');
    expect(girdiKanonik('12,05')).toBe('12.05');
  });
  it('boş ve yalnız virgül boş kalır ya da yalnız ayraç olur', () => {
    expect(girdiKanonik('')).toBe('');
    expect(girdiKanonik(',')).toBe('.');
  });
});

describe('Market limit fiyatı (OrderInput) · TR virgül', () => {
  it('"12,5" → "12.5" (eskiden "125")', () => {
    expect(sanitizePriceInput('12,5')).toBe('12.5');
    expect(sanitizePriceInput('1.234,5')).toBe('1234.5');
    expect(sanitizePriceInput('12.5')).toBe('12.5');
    expect(sanitizePriceInput('12,')).toBe('12.');
    expect(sanitizePriceInput('')).toBe('');
  });
});

describe('openOrderStore.setPrice · TR virgül', () => {
  it('"12,5" store\'da "12.5" olur', () => {
    useOpenOrderStore.getState().setPrice('12,5');
    expect(useOpenOrderStore.getState().price).toBe('12.5');
    useOpenOrderStore.getState().setPrice('1.234,5');
    expect(useOpenOrderStore.getState().price).toBe('1234.5');
  });
});

describe('Admin sayı girdisi · TR virgül', () => {
  it('"12,5" → "12.5"', () => {
    expect(sanitizeNumberInput('12,5')).toBe('12.5');
    expect(sanitizeNumberInput('1.234,5')).toBe('1234.5');
    expect(sanitizeNumberInput('12.5')).toBe('12.5');
  });
  it('sinyal editörü: virgül ondalık, eksi yalnız izinliyse ve başta', () => {
    expect(sinyalSayisi('12,5')).toBe('12.5');
    expect(sinyalSayisi('-12,5', true)).toBe('-12.5');
    expect(sinyalSayisi('-12,5')).toBe('12.5');
    expect(sinyalSayisi('1-2,5', true)).toBe('12.5');
  });
});

// Rol kilidi: virgülü silen ondalık süzgeci ve girdi metnine çıplak parseFloat geri gelmesin.
describe('rol kilidi · ondalık girdiler virgülü silmez', () => {
  const kok = path.join(__dirname, '../../src');
  const dosyalar: string[] = [];
  const gez = (d: string) => {
    for (const a of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, a.name);
      if (a.isDirectory()) gez(p);
      else if (/\.(ts|tsx)$/.test(a.name)) dosyalar.push(p);
    }
  };
  gez(kok);

  it('`[^0-9.]` süzgeci src altında yok', () => {
    const isabet = dosyalar.filter(f => fs.readFileSync(f, 'utf8').includes('[^0-9.]'));
    expect(isabet.map(f => path.relative(kok, f))).toEqual([]);
  });
  it('TP/SL girdisi parseFloat ile okunmaz', () => {
    const tpsl = fs.readFileSync(path.join(kok, 'components/Sheet/TpSlBody.tsx'), 'utf8');
    expect(tpsl).not.toMatch(/parseFloat\((takeProfit|stopLoss)\)/);
    expect(tpsl).toMatch(/girdiSayisi\(takeProfit\)/);
    expect(tpsl).toMatch(/girdiSayisi\(stopLoss\)/);
  });
});
