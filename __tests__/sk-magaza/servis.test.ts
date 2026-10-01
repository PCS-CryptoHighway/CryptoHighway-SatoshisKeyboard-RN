/**
 * A-16 · okuma servisi: üç hâl (tamam · offline · hata) ayrı; yollar ve
 * sorgu parametreleri Server'ın beklediği gibi; H2O kapısı iki ayrı kaynaktan.
 */
const mockGet = jest.fn();
jest.mock('../../src/services/apiClient', () => ({ apiClient: { get: (...a: unknown[]) => mockGet(...a) } }));
const mockBootstrap = jest.fn();
const mockUserFlags = jest.fn();
jest.mock('../../src/services/sk/sk.service', () => ({
  getBootstrap: () => mockBootstrap(),
  getUserFlags: () => mockUserFlags(),
}));

import {
  h2oKapisi,
  kurucuTeklifi,
  okumaSonucu,
  paketKatalogu,
  siraDurumu,
  topuplar,
  vipDurumu,
} from '../../src/sk/ekranlar/magaza/servis';

beforeEach(() => {
  mockGet.mockReset();
  mockBootstrap.mockReset();
  mockUserFlags.mockReset();
});

describe('üç hâl', () => {
  it('status yok = OFFLINE; status var = hata; veri = tamam (boş liste de cevaptır)', () => {
    expect(okumaSonucu({ error: { message: 'x' } }, [])).toEqual({ durum: 'offline' });
    expect(okumaSonucu({ error: { message: 'x', status: 503, code: 'X' } }, [])).toEqual({ durum: 'hata', status: 503, kod: 'X' });
    expect(okumaSonucu({ data: [] }, ['yedek'])).toEqual({ durum: 'tamam', veri: [] });
    expect(okumaSonucu({ data: undefined }, ['yedek'])).toEqual({ durum: 'tamam', veri: ['yedek'] });
  });
  it('fırlayan istek (ağ) OFFLINE olur, uydurma veri dönmez', async () => {
    mockGet.mockRejectedValueOnce(new Error('Network request failed'));
    expect(await paketKatalogu()).toEqual({ durum: 'offline' });
  });
});

describe('yollar', () => {
  it('TOPUP para birimine göre: query currency==GOLD / currency==H2O', async () => {
    mockGet.mockResolvedValue({ data: [] });
    await topuplar('GOLD');
    await topuplar('H2O');
    expect(mockGet.mock.calls).toEqual([
      ['/caravan/topups', { params: { query: 'currency==GOLD', limit: 20 } }],
      ['/caravan/topups', { params: { query: 'currency==H2O', limit: 20 } }],
    ]);
  });
  it('katalog · kurucu · VIP · sıra', async () => {
    mockGet.mockResolvedValue({ data: { available: false } });
    await paketKatalogu();
    await kurucuTeklifi();
    await vipDurumu();
    await siraDurumu();
    expect(mockGet.mock.calls.map(c => c[0])).toEqual([
      '/purchases/packs/catalog',
      '/store-offers/founder',
      '/vip/status',
      '/orders/standings',
    ]);
  });
});

describe('H2O kapısı', () => {
  it('şemsiye DÜNYA değerinden (bootstrap), modül KULLANICI değerinden (/config/flags)', async () => {
    mockBootstrap.mockResolvedValue({ globalFlags: { SK_BOOTSTRAP_ENABLED: true, SK_IAP_H2O_ENABLED: false } });
    mockUserFlags.mockResolvedValue({ SK_BOOTSTRAP_ENABLED: false, SK_IAP_H2O_ENABLED: true });
    expect(await h2oKapisi()).toEqual({ semsiye: true, modul: true });
  });
  it('allowlist kullanıcıyı açsa da şemsiye dünyada kapalıysa kapalı (sunucu skAcikMi allowlist okumaz)', async () => {
    mockBootstrap.mockResolvedValue({ globalFlags: { SK_BOOTSTRAP_ENABLED: false } });
    mockUserFlags.mockResolvedValue({ SK_BOOTSTRAP_ENABLED: true, SK_IAP_H2O_ENABLED: true });
    expect(await h2oKapisi()).toEqual({ semsiye: false, modul: true });
  });
  it('okunamayan kaynak null (kapalı sayılır), uydurulmaz', async () => {
    mockBootstrap.mockResolvedValue(undefined);
    mockUserFlags.mockRejectedValue(new Error('x'));
    expect(await h2oKapisi()).toEqual({ semsiye: null, modul: null });
  });
});
