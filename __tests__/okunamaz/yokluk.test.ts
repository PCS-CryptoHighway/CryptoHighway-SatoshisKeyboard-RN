/**
 * OKUNAMAZSA 0 DEĞİL — ortak yardımcı (`src/sk/sifir/yokluk.ts`). Bu yardımcıya
 * bağlanan gösterim yerleri: SubHeader · ActivityHeader · AccountInfo · Wallet ·
 * Profile · Market yetersiz-bakiye diyaloğu · CreateOrder Gold diyaloğu + bakiye satırı
 * (geri dönüşleri `tools/nobet/okunamaz_sifir.py` yakalar).
 */
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import { bilinenMetin, cuzdanBakiyesi, kalemMiktari, listeMiktari } from '../../src/sk/sifir/yokluk';

describe('kalemMiktari (useUserItem)', () => {
  it('undefined = okunmadı → bilinmiyor; null = satır yok → gerçek 0; satır → miktar', () => {
    expect(kalemMiktari(undefined)).toBeUndefined();
    expect(kalemMiktari(null)).toBe(0);
    expect(kalemMiktari({ quantity: 12 })).toBe(12);
    expect(kalemMiktari({ availableQuantity: 3 }, 'availableQuantity')).toBe(3);
  });
});

describe('listeMiktari (sayfalı envanter)', () => {
  const bul = (k: { itemId: string }) => k.itemId === 'x';
  it('liste okunmadı → bilinmiyor', () => {
    expect(listeMiktari<{ itemId: string; availableQuantity: number }>(undefined, false, bul)).toBeUndefined();
  });
  it('satır yok + sonraki sayfa var → bilinmiyor; son sayfa → 0', () => {
    const s = [{ data: [{ itemId: 'y', availableQuantity: 1 }] }];
    expect(listeMiktari(s, true, bul)).toBeUndefined();
    expect(listeMiktari(s, false, bul)).toBe(0);
  });
  it('satır var → miktarı (sonraki sayfadan bağımsız)', () => {
    expect(listeMiktari([{ data: [{ itemId: 'x', availableQuantity: 5 }] }], true, bul)).toBe(5);
  });
});

describe('cuzdanBakiyesi', () => {
  it('cüzdan okunmadı → bilinmiyor (getActiveDisplayBalance gibi "0" DEĞİL)', () => {
    expect(cuzdanBakiyesi(undefined)).toBeUndefined();
    expect(cuzdanBakiyesi(null, 'MARKET')).toBeUndefined();
  });
  it('cüzdan okundu → havuz bakiyesi', () => {
    expect(cuzdanBakiyesi({ usdBalance: '250' } as never)).toBe('250');
  });
});

describe('bilinenMetin', () => {
  it('bilinmiyor → "—"; 0 bilinen bir değerdir → biçimlenir', () => {
    expect(bilinenMetin(undefined, String)).toBe('—');
    expect(bilinenMetin(0, String)).toBe('0');
  });
});
