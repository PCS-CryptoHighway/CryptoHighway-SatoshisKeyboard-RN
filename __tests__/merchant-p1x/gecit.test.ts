/**
 * Yumuşak para geçidi (RN-merchant-p1x 2026-10-08; iOS `P1XSymbol.isSoftCurrency` ikizi).
 * Server eşya pazarı `quoteAsset`/`quoteItemName` `'P1X'` gönderir; eski uçlar `'USD'`.
 */
const mockDil = { dil: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.dil;
  },
  t: (k: string) => k,
}));

import { birimAdi, gonderim, kotaTutari, yumusakParaMi } from '../../src/sk/para/yumusakPara';
import { kurEtiketi } from '../../src/sk/para/kurAdi';
import { kotaFiyati, kotaKisa } from '../../src/screens/TerminalProScreen/kotaBicim';
import { pickDefaultTradePair } from '../../src/screens/TerminalScreen/Contents/MerchantContent/services/merchantContent.service';
import { filterTradePairs } from '../../src/screens/ProScreen/Contents/MerchantProContent/services/merchantProContent.service';

const cift = (id: string, quoteAsset: string, quoteItemName: string | null) =>
  ({ id, baseItemName: 'IRON', quoteAsset, quoteItemName }) as never;

beforeEach(() => {
  mockDil.dil = 'en';
});

describe('yumusakParaMi', () => {
  it('P1X ve USD (büyük/küçük harf) yumuşak para; eşya ve boş değil', () => {
    expect(yumusakParaMi('P1X')).toBe(true);
    expect(yumusakParaMi('USD')).toBe(true);
    expect(yumusakParaMi('p1x')).toBe(true);
    expect(yumusakParaMi(' usd ')).toBe(true);
    expect(yumusakParaMi('ITEM')).toBe(false);
    expect(yumusakParaMi('GOLD')).toBe(false);
    expect(yumusakParaMi('')).toBe(false);
    expect(yumusakParaMi(null)).toBe(false);
    expect(yumusakParaMi(undefined)).toBe(false);
  });
});

describe('ad: kurEtiketi · birimAdi', () => {
  it('P1X adı oyuncuya çıkmaz: EN VIRTUAL $ / virtual $, TR SANAL $ / sanal $', () => {
    expect(kurEtiketi('P1X')).toBe('VIRTUAL $');
    expect(kurEtiketi('USD')).toBe('VIRTUAL $');
    expect(birimAdi('P1X', 'P1X', 'en')).toBe('virtual $');
    mockDil.dil = 'tr';
    expect(kurEtiketi('P1X')).toBe('SANAL $');
    expect(birimAdi('P1X', 'P1X', 'tr')).toBe('sanal $');
  });
  it('eşya kotası kendi adıyla', () => {
    expect(kurEtiketi('ITEM', 'Gold')).toBe('Gold');
    expect(kurEtiketi('GOLD')).toBe('GOLD');
    expect(birimAdi('ITEM', 'Gold', 'en')).toBe('Gold');
    expect(kurEtiketi(null)).toBe('');
  });
});

describe('tutar: kotaTutari · kotaFiyati · kotaKisa', () => {
  it('yumuşak parada P1X ÷100 sanal $ (seçili dil); eşyada çağıranın biçimi', () => {
    expect(kotaTutari('1250', 'P1X', 'en', () => 'x')).toBe('$12.50');
    expect(kotaTutari(123456, 'P1X', 'tr', () => 'x')).toBe('$1.234,56');
    expect(kotaTutari('12', 'ITEM', 'en', n => `${n}G`)).toBe('12G');
    expect(kotaFiyati('1250', 'P1X')).toBe('$12.50');
    expect(kotaFiyati('12', 'ITEM')).toBe('12.00');
    expect(kotaKisa(123456, 'P1X')).toBe('$1.2K');
    expect(kotaKisa(1500, 'ITEM')).toBe('1.5K');
  });
});

describe('girdi: gonderim', () => {
  it('oyuncu $ yazar → P1X ×100 (kuruşun altı atılır); eşyada aynen', () => {
    expect(gonderim('12.5', 'P1X')).toBe('1250');
    expect(gonderim('12,5', 'USD')).toBe('1250');
    expect(gonderim('0,019', 'P1X')).toBe('1');
    expect(gonderim('12.5', 'ITEM')).toBe('12.5');
  });
});

describe('servisler süzgeci geçitten okur', () => {
  const ciftler = [cift('g', 'ITEM', 'Gold'), cift('p', 'P1X', 'P1X'), cift('u', 'USD', 'USD')];
  it('varsayılan çift: ilk yumuşak para çifti', () => {
    expect((pickDefaultTradePair(ciftler) as { id: string } | null)?.id).toBe('p');
  });
  it('USD sekmesi P1X çiftini gösterir; Gold sekmesi göstermez', () => {
    expect(filterTradePairs(ciftler, 'USD', '').map((c: { id: string }) => c.id)).toEqual(['p', 'u']);
    expect(filterTradePairs(ciftler, 'Gold', '').map((c: { id: string }) => c.id)).toEqual(['g']);
  });
});
