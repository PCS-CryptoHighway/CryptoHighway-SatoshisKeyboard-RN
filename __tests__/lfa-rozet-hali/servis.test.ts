/**
 * Blok 375 · KARAR 93 — `getLfaBadgeStatus` hatayı YUTMAZ: `toAppError` fırlatır
 * (eskiden `null` dönüyordu → düşen istek "rozet yok" ile aynıydı). Sahte olan
 * yalnız `apiClient`in ağ ucu.
 */
const mockGet = jest.fn();
jest.mock('../../src/services/apiClient', () => ({
  apiClient: { get: (...a: unknown[]) => mockGet(...a) },
}));

import { getLfaBadgeStatus } from '../../src/services/lfa/lfa.service';
import { rozetHaliSinifla } from '../../src/hook/LFA/rozetHali';

describe('getLfaBadgeStatus', () => {
  beforeEach(() => mockGet.mockReset());

  it('cevap → veri; boş cevap → null (sunucu "rozet yok" dedi)', async () => {
    mockGet.mockResolvedValueOnce({ data: { equippedCount: 3 } });
    await expect(getLfaBadgeStatus()).resolves.toEqual({ equippedCount: 3 });
    mockGet.mockResolvedValueOnce({ data: undefined });
    await expect(getLfaBadgeStatus()).resolves.toBeNull();
    expect(mockGet).toHaveBeenCalledWith('/lfa/badge');
  });

  it('hata → fırlatır, durum kodu korunur → hâl sınıflanır', async () => {
    mockGet.mockResolvedValueOnce({ error: { status: 503, message: 'down' } });
    const e = await getLfaBadgeStatus().then(
      () => undefined,
      (x: unknown) => x,
    );
    expect(e).toEqual(expect.objectContaining({ status: 503 }));
    expect(rozetHaliSinifla(e)).toBe('offline');
    mockGet.mockResolvedValueOnce({ error: { status: 409, code: 'ACCOUNT_REQUIRED' } });
    const h = await getLfaBadgeStatus().then(
      () => undefined,
      (x: unknown) => x,
    );
    expect(rozetHaliSinifla(h)).toBe('hesap');
  });
});
