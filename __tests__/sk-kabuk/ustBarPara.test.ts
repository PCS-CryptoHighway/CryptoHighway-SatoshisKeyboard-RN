/**
 * Üst bar bakiyesi (RN-6): `usdBalance` sunucunun `p1xBalance`ıdır (h.34:
 * 100 P1X = 1 $). iOS `SKSanalDolar.metin(p1xBalance / 100)` ile aynı;
 * önceden ham P1X `$`sız basılıyordu ($10.000 → "1,000,000").
 */
jest.mock('../../src/hook/profile/profile.hook', () => ({ useProfile: () => ({}), useWallet: () => ({}) }));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({ useUserItem: () => ({}) }));
jest.mock('../../src/hook/notification.hook', () => ({ useUnreadCount: () => ({}) }));
jest.mock('../../src/providers/WebSocketProvider/WebSocketProvider', () => ({ useWebSocket: () => ({}) }));

import { adetMetni, paraMetni } from '../../src/sk/kabuk/ustBarOzeti';

describe('üst bar sanal $ bakiyesi', () => {
  it.each([
    ['1000000', 'en', '$10,000.00'],
    ['1000000', 'tr', '$10.000,00'],
    [1_000_000, 'en', '$10,000.00'],
    ['3120', 'en', '$31.20'],
    ['0', 'tr', '$0,00'],
    ['-75', 'en', '-$0.75'],
    ['9223372036854775807', 'en', '$92,233,720,368,547,758.07'],
  ] as const)('%p P1X (%s) → %p', (p1x, dil, beklenen) => expect(paraMetni(p1x, dil)).toBe(beklenen));

  it.each([undefined, null, '', 'abc', {}])('okunamayan %p → "-" (sahte sayı yok)', ham => {
    expect(paraMetni(ham, 'en')).toBe('-');
  });
});

describe('üst bar Gold adedi (KARAR 52 i, R-K6b)', () => {
  it.each([
    [12500, 'en', '12,500'],
    [12500, 'tr', '12.500'],
    ['1234.5', 'tr', '1.234,5'],
    [0, 'tr', '0'],
  ] as const)('%p %s → %s', (v, dil, beklenen) => {
    expect(adetMetni(v, dil)).toBe(beklenen);
  });
  it.each([undefined, null, '', 'abc'])('okunamayan %p → "-"', ham => {
    expect(adetMetni(ham, 'tr')).toBe('-');
  });
});
