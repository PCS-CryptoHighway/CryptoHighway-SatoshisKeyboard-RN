/**
 * Refinement maliyeti P1X defteridir; sunucu adı `p1xCost` / `costPaid.p1xAmount`
 * (Server `refinement.service.ts`). RN 1.3 adı `usdCost` okuyordu → ekranda boş "$".
 */
const mockGet = jest.fn();
const mockPost = jest.fn();
jest.mock('../../src/services/apiClient', () => ({ apiClient: { get: (...a: unknown[]) => mockGet(...a), post: (...a: unknown[]) => mockPost(...a) } }));
jest.mock('../../src/utils/logger', () => ({ createUILogger: () => ({ info: jest.fn(), error: jest.fn() }) }));

import { getRefinementPreview, refineItem } from '../../src/services/refinement/refinement.service';

it('önizleme: p1xCost → usdCost (P1X); yoksa yok (okunamadı ≠ 0)', async () => {
  mockGet.mockResolvedValueOnce({ data: { nextLevel: 2, p1xCost: 2000000000, goldCost: 5 } });
  expect((await getRefinementPreview('u1')).usdCost).toBe(2000000000);
  mockGet.mockResolvedValueOnce({ data: { nextLevel: 2, goldCost: 5 } });
  expect((await getRefinementPreview('u1')).usdCost).toBeUndefined();
});

it('sonuç: costPaid.p1xAmount → usdAmount', async () => {
  mockPost.mockResolvedValueOnce({ data: { success: true, costPaid: { p1xAmount: 300, goldAmount: 2 } } });
  expect((await refineItem({ userItemId: 'u1' })).costPaid.usdAmount).toBe(300);
});
