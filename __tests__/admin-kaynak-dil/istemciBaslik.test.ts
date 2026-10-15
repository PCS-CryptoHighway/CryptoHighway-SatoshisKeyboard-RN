/**
 * Blok 331: admin formunun `{ headers: { 'Accept-Language': 'en' } }` seçeneği gerçek `ApiClient`te uygulama
 * dilini (i18n `tr`) gerçekten ezer — `form.test.tsx` istemciyi sahteler, bu dosya birleştirme sırasını kilitler.
 */
jest.mock('i18next', () => ({ __esModule: true, default: { language: 'tr' } }));

import { ApiClient } from '../../src/services/apiClient';

const basliklar: Record<string, string>[] = [];
beforeEach(() => {
  basliklar.length = 0;
  (global as any).fetch = jest.fn(async (_url: string, init: { headers: Record<string, string> }) => {
    basliklar.push(init.headers);
    return { ok: true, status: 200, statusText: 'OK', text: async () => JSON.stringify({ data: {} }) };
  });
});

it('seçenek başlığı uygulama dilini ezer (en), seçeneksiz istek uygulama dilini taşır (tr)', async () => {
  const istemci = new ApiClient({ baseURL: 'http://sunucu.test' });
  await istemci.get('/games/g1', { headers: { 'Accept-Language': 'en' } });
  await istemci.get('/games');
  expect(basliklar.map(b => b['Accept-Language'])).toEqual(['en', 'tr']);
});
