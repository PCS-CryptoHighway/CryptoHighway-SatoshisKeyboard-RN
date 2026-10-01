/**
 * A-23 · Onboarding hunisi: iOS `FunnelTelemetry` sözleşmesi.
 * Kanal `/logs/error` (public), Authorization YOK, `X-Install-Id` VAR, zarf Server
 * `ui-log.schema.ts` `.strict()` üst alanlarıyla birebir; 4xx düşer, 5xx/429/ağ/adres-yok kalır.
 */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  KURULUM_ANAHTARI,
  KUYRUK_ANAHTARI,
  KUYRUK_TAVANI,
  huni,
  huniOrtami,
  huniSifirla,
  kurulumKimligi,
  zarfKur,
} from '../../src/sk/ekranlar/rehber/huni';

/** Server `src/features/ui-log/ui-log.schema.ts` (`sk` @ 07838f36) üst alanları. */
const SEMA_UST_ALANLARI = ['message', 'stack', 'url', 'userAgent', 'appVersion', 'locale', 'meta', 'userId'];

type Cagri = { url: string; init: RequestInit };
let cagrilar: Cagri[] = [];
let durum = 201;
const getir = jest.fn(async (url: string, init: RequestInit) => {
  cagrilar.push({ url, init });
  return { status: durum } as Response;
});

const kuyruk = async () => JSON.parse((await AsyncStorage.getItem(KUYRUK_ANAHTARI)) ?? '[]') as string[];

beforeEach(async () => {
  await AsyncStorage.clear();
  cagrilar = [];
  durum = 201;
  getir.mockClear();
  huniSifirla();
  huniOrtami({ taban: () => 'https://api.ornek.test/', getir: getir as unknown as typeof fetch });
});

test('zarf: şemanın üst alanlarından başkası yok, userId hiç yazılmaz; meta iOS adlarıyla', async () => {
  const z = await zarfKur('onboarding_done', { how: 'skip', ix: '2' });
  for (const k of Object.keys(z)) expect(SEMA_UST_ALANLARI).toContain(k);
  expect(z).not.toHaveProperty('userId');
  expect(z.message).toBe('funnel onboarding_done');
  expect(z.meta).toMatchObject({ event: 'onboarding_done', how: 'skip', ix: '2', platform: expect.any(String) });
  for (const k of ['os', 'build', 'online', 'sid', 't', 'install_id', 'eid', 'dbg']) expect(typeof z.meta[k]).toBe('string');
  expect(z.meta.install_id).toMatch(/^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/);
  for (const v of Object.values(z.meta)) expect(v.length).toBeLessThanOrEqual(64);
});

test('gönderim: POST {taban}/logs/error · X-Install-Id · Authorization YOK', async () => {
  await huni('onboarding_page_view', { ix: '0' });
  expect(cagrilar).toHaveLength(1);
  const { url, init } = cagrilar[0];
  expect(url).toBe('https://api.ornek.test/logs/error');
  expect(init.method).toBe('POST');
  const basliklar = init.headers as Record<string, string>;
  expect(Object.keys(basliklar).map(k => k.toLowerCase())).not.toContain('authorization');
  expect(basliklar['X-Install-Id']).toBe(await AsyncStorage.getItem(KURULUM_ANAHTARI));
  expect(JSON.parse(init.body as string).meta.ix).toBe('0');
  expect(await kuyruk()).toEqual([]);
});

test('kurulum kimliği tek: eşzamanlı ilk çağrılar aynı kimliği alır ve kalıcıdır', async () => {
  const [a, b] = await Promise.all([kurulumKimligi(), kurulumKimligi()]);
  expect(a).toBe(b);
  expect(await AsyncStorage.getItem(KURULUM_ANAHTARI)).toBe(a);
});

test('dedupe: aynı anahtar süreç ömründe bir kez gider', async () => {
  await huni('onboarding_page_view', { ix: '1' }, 'onboarding_page:1');
  await huni('onboarding_page_view', { ix: '1' }, 'onboarding_page:1');
  await huni('onboarding_page_view', { ix: '2' }, 'onboarding_page:2');
  expect(cagrilar.map(c => JSON.parse(c.init.body as string).meta.ix)).toEqual(['1', '2']);
});

test.each([
  [500, 'kalır'],
  [503, 'kalır'],
  [429, 'kalır'],
  [400, 'düşer'],
  [404, 'düşer'],
  [201, 'düşer'],
])('HTTP %i → kuyrukta %s', async (s, sonuc) => {
  durum = s;
  await huni('onboarding_done', { how: 'finish', ix: '4' });
  expect((await kuyruk()).length).toBe(sonuc === 'kalır' ? 1 : 0);
});

test('ağ hatası ve API adresi yok → gönderilmedi, kuyrukta kalır; sonra boşalır', async () => {
  getir.mockImplementationOnce(async () => {
    throw new Error('ağ yok');
  });
  await huni('onboarding_page_view', { ix: '0' });
  expect(await kuyruk()).toHaveLength(1);

  huniOrtami({ taban: () => undefined });
  await huni('onboarding_page_view', { ix: '1' });
  expect(await kuyruk()).toHaveLength(2);
  expect(cagrilar).toHaveLength(0); // ağ hatası kayda geçmedi; adres yokken istek hiç atılmadı

  huniOrtami({ taban: () => 'https://api.ornek.test' });
  await huni('onboarding_page_view', { ix: '2' });
  expect(await kuyruk()).toEqual([]);
  expect(cagrilar.map(c => JSON.parse(c.init.body as string).meta.ix)).toEqual(['0', '1', '2']); // sıra korunur
});

test(`kuyruk tavanı ${KUYRUK_TAVANI}: en eski düşer`, async () => {
  durum = 503;
  for (let i = 0; i < KUYRUK_TAVANI + 5; i++) await huni('onboarding_page_view', { ix: `${i}` });
  const k = await kuyruk();
  expect(k).toHaveLength(KUYRUK_TAVANI);
  expect(JSON.parse(k[0]).meta.ix).toBe('5');
});
