/**
 * TR yüzde (RN-tr-bicim, KARAR 52 i): EN `1.20%` · TR `%1,20`. CH PnL rozeti,
 * işlem kartı, limit emir yüzde tuşu — çizilmiş ağaçtan okunur.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

const dil = { language: 'en' };
jest.mock('i18next', () => dil);
jest.mock('../../src/providers/ThemeProvider/ThemeProvider', () => ({
  useTheme: () => ({ theme: { colors: { tradeBuy: '#00FF00', tradeSell: '#FF0000', primary: '#00FF00', error: '#FF0000' } } }),
}));

import PnLTag from '../../src/components/PnLTag';
import { getNumpadLayout } from '../../src/screens/LimitOrderScreen/Action/types';

const metin = (el: React.ReactElement) => {
  let r!: ReactTestRenderer.ReactTestRenderer;
  act(() => { r = ReactTestRenderer.create(el); });
  return JSON.stringify(r.toJSON());
};

describe('CH PnL rozeti', () => {
  afterEach(() => { dil.language = 'en'; });
  it('EN: işaret + boşluk, % sonda (değişmedi)', () => {
    expect(metin(<PnLTag value={1.234} />)).toContain('"+ 1.23%"');
    expect(metin(<PnLTag value={-1.2} />)).toContain('"-1.20%"');
  });
  it('TR: % önde, ondalık virgül', () => {
    dil.language = 'tr';
    expect(metin(<PnLTag value={1.234} />)).toContain('"+ %1,23"');
    expect(metin(<PnLTag value={-1.2} />)).toContain('"-%1,20"');
  });
  it('yüzde dışı ek verilirse % eklenmez', () => {
    dil.language = 'tr';
    expect(metin(<PnLTag value={2} suffix="x" />)).toContain('"+ 2,00x"');
  });
});

describe('limit emir yüzde tuşu', () => {
  const tuslar = (alis: boolean, d: 'en' | 'tr') =>
    getNumpadLayout(alis, d).flat().filter(t => t.type === 'action' && /\d/.test(t.value)).map(t => t.value);
  // index.tsx: parseInt(value.replace('+', '').replace('%', ''), 10)
  const oku = (v: string) => parseInt(v.replace('+', '').replace('%', ''), 10);
  it('EN `+5%` · TR `+%5`; okuyucu iki dilde aynı sayıyı alır', () => {
    expect(tuslar(false, 'en')).toEqual(['+5%', '+2%', '+1%']);
    expect(tuslar(false, 'tr')).toEqual(['+%5', '+%2', '+%1']);
    expect(tuslar(true, 'tr')).toEqual(['-%5', '-%2', '-%1']);
    expect(tuslar(true, 'tr').map(oku)).toEqual([-5, -2, -1]);
    expect(tuslar(false, 'tr').map(oku)).toEqual([5, 2, 1]);
  });
});
