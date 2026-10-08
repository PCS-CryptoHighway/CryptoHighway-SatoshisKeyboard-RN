/**
 * CH 1.3 P1X DEFTERİ → SANAL $ (RN-p1x-ch 2026-10-08; h.34: 100 P1X = $1).
 * Cüzdan `usdBalance`, pozisyon `marginUsd`/`sizeUsd`/`pnlUsd` ve equity akışı
 * P1X'tir (Server `activeMission.controller.ts:46-48`, `mission.controller.ts:179-181`,
 * `activeMission.worker.ts` equity yükü). Ham sayı `$` diye basılmaz.
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import { girdiSuz, girdidenP1x, p1xGirdiMetni, p1xKisa } from '../../src/sk/para/sanalDolar';
import { equityFromWire } from '../../src/services/market/equity.wire';

describe('p1xKisa (kısa sanal $)', () => {
  it('÷100 sonra kısa kural: EN K M · TR B Mn (bölünmez boşluk)', () => {
    expect(p1xKisa('1000000', 'en')).toBe('$10K');
    expect(p1xKisa(123456, 'en')).toBe('$1.2K');
    expect(p1xKisa('123456', 'tr')).toBe('$1,2 B');
    expect(p1xKisa('250000000', 'tr')).toBe('$2,5 Mn');
    expect(p1xKisa('99999', 'en')).toBe('$999');
    expect(p1xKisa('0', 'en')).toBe('$0');
  });
  it('negatif −∞ (kaybı küçük göstermez); okunamayan —', () => {
    expect(p1xKisa('-75', 'en')).toBe('-$1');
    expect(p1xKisa('abc', 'en')).toBe('—');
    expect(p1xKisa(Number.NaN, 'en')).toBe('—');
  });
});

describe('teminat girdisi: defter P1X, oyuncu sanal $ yazar', () => {
  it('P1X → girdi metni: binliksiz, 2 hane, dilin ondalığı', () => {
    expect(p1xGirdiMetni('1000', 'en')).toBe('10.00');
    expect(p1xGirdiMetni('1000', 'tr')).toBe('10,00');
    expect(p1xGirdiMetni('123456789', 'en')).toBe('1234567.89');
    expect(p1xGirdiMetni('1', 'en')).toBe('0.01');
    expect(p1xGirdiMetni('', 'en')).toBe('');
    expect(p1xGirdiMetni(undefined, 'en')).toBe('');
  });
  it('sanal $ girdisi → P1X tam sayı (×100, kuruşun altı aşağı)', () => {
    expect(girdidenP1x('10')).toBe('1000');
    expect(girdidenP1x('10.5')).toBe('1050');
    expect(girdidenP1x('10,25')).toBe('1025');
    expect(girdidenP1x('0,5')).toBe('50');
    expect(girdidenP1x('.07')).toBe('7');
    expect(girdidenP1x('1.999')).toBe('199');
    expect(girdidenP1x('')).toBe('');
    expect(girdidenP1x('$')).toBe('');
    expect(girdidenP1x('0')).toBe('0');
  });
  it('gidiş-dönüş kayıpsız', () => {
    for (const p of ['1', '50', '1000', '1234567']) {
      expect(girdidenP1x(p1xGirdiMetni(p, 'tr'))).toBe(p);
      expect(girdidenP1x(p1xGirdiMetni(p, 'en'))).toBe(p);
    }
  });
  it('yazarken süz: tek ayraç (dilin), en çok 2 kesir, baştaki sıfır düşer', () => {
    expect(girdiSuz('0012', 'en')).toBe('12');
    expect(girdiSuz('12.345', 'en')).toBe('12.34');
    expect(girdiSuz('12.3.4', 'tr')).toBe('12,34');
    expect(girdiSuz(',5', 'tr')).toBe('0,5');
    expect(girdiSuz('1a2', 'en')).toBe('12');
  });
});

describe('equity akışı: sunucu *P1x adları', () => {
  it('balanceP1x/projectedP1x/pendingCraftP1x okunur (eski *Usd adı "undefined" basıyordu)', () => {
    expect(
      equityFromWire({ userId: 'u', balanceP1x: '1000.00', reservedP1x: '0.00', baseEnergy: '500.00', pendingCraftP1x: '-25.00', projectedP1x: '1475.00' }),
    ).toEqual({ balanceUsd: '1000.00', projectedUsd: '1475.00', unrealizedPnlUsd: '-25.00' });
  });
  it('eski adlar da okunur (geçiş); alan yoksa null (okunamadı ≠ 0)', () => {
    expect(equityFromWire({ balanceUsd: '1', projectedUsd: '2', unrealizedPnlUsd: '3' })).toEqual({
      balanceUsd: '1',
      projectedUsd: '2',
      unrealizedPnlUsd: '3',
    });
    expect(equityFromWire({ userId: 'u' })).toBeNull();
    expect(equityFromWire(null)).toBeNull();
  });
});

describe('dil tabloları: sanal $ metni alan yer tutucu ikinci kez $ ile sarılmaz', () => {
  // Bu anahtarlara giden değer `p1xMetni` çıktısıdır ("$10.00"); "${{x}}" ya da
  // "{{x}} virtual $" → "$$10.00" / "$10.00 virtual $". Doğrusu "virtual {{x}}" / "sanal {{x}}" (KARAR 52 g).
  const ANAHTARLAR = [
    'createOrder.balance',
    'trades.action.insufficientUsdMessage',
    'trades.action.harvestMessage',
    'trades.harvest.dialog.message',
    'trades.harvest.dialog.freeHarvest',
  ];
  const oku = (dil: string) => require(`../../src/localization/locales/${dil}.json`);
  const al = (j: any, yol: string): string => yol.split('.').reduce((d, k) => d?.[k], j);
  it.each(['en', 'tr'])('%s', dil => {
    const j = oku(dil);
    for (const a of ANAHTARLAR) {
      const v = al(j, a);
      expect(typeof v).toBe('string');
      expect(v).not.toMatch(/\$\{\{|\}\}\s*(virtual |sanal )?\$/i);
      expect(v).toMatch(/(virtual|sanal) \{\{/i);
    }
  });
});
