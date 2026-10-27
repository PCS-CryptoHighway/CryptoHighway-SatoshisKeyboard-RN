/**
 * Blok 525 · P02 sinyal kartı satır etiketleri tek biçim: büyük harf (KARAR-NOTU-525, Y-154-1).
 *   E1 kartın iki «Size/Büyüklük» çağrı yeri `buyukHarf(t('sk.terminal.k.size'), 'dil')`; çıplak etiket kalmaz
 *   E2 oyun dili EN → «SIZE» · TR → «BÜYÜKLÜK» (TR İ/I kuralı, cihaz yereli değil)
 *   E3 tablo baytı değişmez (yeni anahtar yok; cümle biçimi Terminal maliyet dökümünde kalır)
 */
import fs from 'fs';
import path from 'path';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
const mockI18n: { language: string } = require('i18next');

import { t, DIL_TABLOSU } from '../dil';
import { buyukHarf } from '../../../harf/harf';

const KART = path.join(__dirname, '..', 'kalip', 'KalipSinyal.tsx');

describe('Blok 525 · sinyal kartı Size etiketi büyük harf', () => {
  afterAll(() => {
    mockI18n.language = 'en';
  });

  it('E1 iki çağrı yeri buyukHarf(…, dil) ile; çıplak etiket yok', () => {
    const src = fs.readFileSync(KART, 'utf8');
    expect(src.match(/etiket=\{buyukHarf\(t\('sk\.terminal\.k\.size'\), 'dil'\)\}/g)?.length).toBe(2);
    expect(src).not.toMatch(/etiket=\{t\('sk\.terminal\.k\.size'\)\}/);
    expect(src).not.toMatch(/textTransform/);
  });

  it('E2 EN SIZE · TR BÜYÜKLÜK', () => {
    mockI18n.language = 'en';
    expect(buyukHarf(t('sk.terminal.k.size'), 'dil')).toBe('SIZE');
    mockI18n.language = 'tr';
    expect(buyukHarf(t('sk.terminal.k.size'), 'dil')).toBe('BÜYÜKLÜK');
  });

  it('E3 tablo baytı aynı', () => {
    expect(DIL_TABLOSU.en['sk.terminal.k.size']).toBe('Size');
    expect(DIL_TABLOSU.tr['sk.terminal.k.size']).toBe('Büyüklük');
  });
});
