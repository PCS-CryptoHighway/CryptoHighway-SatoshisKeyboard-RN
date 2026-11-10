/**
 * Üst çubuk SERİ + H2O sunucudan (sk-rn-ustbar-seri). Önceden `useUstBarOzeti`
 * `seri: 0` ve `h2o: '-'` sabit dönüyordu → oyuncunun gerçek serisi ve H2O
 * bakiyesi hiç çizilmiyordu ("her şey gerçek" ihlali).
 *
 *   seri ← `GET /intel/progress` `currentStreak` + `lastActiveDate` (iOS
 *          `SKUstBarKoprusu`: `DurustSeri.gosterilecek`; kırık seri 0 = DAY ONE)
 *   h2o  ← `GET /sk/wallet` `balances.h2oCenti` (Server `sk-cuzdan`; H2O centi)
 *
 * Okunamayan seri `null` (iOS `seri: nil` → a11y "CONNECTING…"), okunamayan
 * H2O `-`; sıfır UYDURULMAZ.
 */
import React from 'react';

jest.mock('i18next', () => ({ language: 'en', exists: () => false, t: (k: string) => k }));
jest.mock('../../src/services/apiClient', () => ({
  ApiClient: jest.fn(),
  apiClient: { get: jest.fn(), post: jest.fn(), delete: jest.fn() },
}));
jest.mock('../../src/hook/profile/profile.hook', () => ({ useProfile: () => ({}), useWallet: () => ({}) }));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({ useUserItem: () => ({}) }));
jest.mock('../../src/hook/notification.hook', () => ({ useUnreadCount: () => ({}) }));
jest.mock('../../src/providers/WebSocketProvider/WebSocketProvider', () => ({ useWebSocket: () => ({}) }));
let mockUid: string | undefined = 'u-1';
jest.mock('../../src/store/authStore', () => ({
  useAuthStore: (sel: (s: unknown) => unknown) => sel({ user: mockUid ? { uid: mockUid } : null }),
}));
let mockDil: 'en' | 'tr' = 'en';
jest.mock('../../src/sk/para/sanalDolar', () => ({
  ...jest.requireActual('../../src/sk/para/sanalDolar'),
  seciliParaDili: () => mockDil,
}));

import ReactTestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { apiClient } from '../../src/services/apiClient';
import { h2oMetni, useUstBarOzeti, type SkUstBarOzeti } from '../../src/sk/kabuk/ustBarOzeti';

const get = apiClient.get as jest.Mock;

const bugun = new Date().toISOString();
const ucGunOnce = new Date(Date.now() - 3 * 86_400_000).toISOString();
const ilerleme = (currentStreak: number, lastActiveDate: string | null) => ({
  currentStreak,
  longestStreak: Math.max(currentStreak, 20),
  totalExecutions: 40,
  signalLevel: 3,
  signalXp: 120,
  paidTier: 0,
  lastActiveDate,
});

type Yanit = { data?: unknown; error?: { status: number; message: string } };
const sunucu = (yanitlar: Record<string, Yanit>) =>
  get.mockImplementation(async (yol: string) => yanitlar[yol] ?? { error: { status: 404, message: 'yok' } });

const oku = async (): Promise<SkUstBarOzeti> => {
  let son: SkUstBarOzeti | undefined;
  const Okuyucu = () => {
    son = useUstBarOzeti();
    return null;
  };
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let kok: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    kok = ReactTestRenderer.create(
      <QueryClientProvider client={qc}>
        <Okuyucu />
      </QueryClientProvider>,
    );
  });
  await act(async () => {
    await new Promise(r => setTimeout(r, 0));
  });
  act(() => kok?.unmount());
  qc.clear();
  return son as SkUstBarOzeti;
};

beforeEach(() => {
  get.mockReset();
  mockUid = 'u-1';
  mockDil = 'en';
});

describe('üst çubuk serisi sunucudan (/intel/progress)', () => {
  it('canlı seri 12 → 12 (sabit 0 değil)', async () => {
    sunucu({ '/intel/progress': { data: ilerleme(12, bugun) }, '/sk/wallet': { data: { balances: {} } } });
    expect((await oku()).seri).toBe(12);
    expect(get).toHaveBeenCalledWith('/intel/progress');
  });

  it('tarihsiz seri 7 → 7 (bilinmeyen tarih kırık sayılmaz)', async () => {
    sunucu({ '/intel/progress': { data: ilerleme(7, null) } });
    expect((await oku()).seri).toBe(7);
  });

  it('kırık seri (3 gün önce) → 0 = DAY ONE (DurustSeri)', async () => {
    sunucu({ '/intel/progress': { data: ilerleme(5, ucGunOnce) } });
    expect((await oku()).seri).toBe(0);
  });

  it('okunamayan seri → null (sıfır uydurulmaz)', async () => {
    sunucu({ '/intel/progress': { error: { status: 500, message: 'x' } } });
    expect((await oku()).seri).toBeNull();
  });

  it('sözleşmeye uymayan gövde → null', async () => {
    sunucu({ '/intel/progress': { data: { currentStreak: 'on iki' } } });
    expect((await oku()).seri).toBeNull();
  });

  it('oturum yok → istek yok, seri null', async () => {
    mockUid = undefined;
    sunucu({ '/intel/progress': { data: ilerleme(12, bugun) } });
    expect((await oku()).seri).toBeNull();
    expect(get).not.toHaveBeenCalled();
  });
});

describe('tazeleme hatası son gerçek değeri silmez (iOS `fetchSignalProgress` sessiz hata)', () => {
  it('seri 12 + H2O 40 okundu → yenileme 500 → hâlâ 12 ve "40"', async () => {
    sunucu({ '/intel/progress': { data: ilerleme(12, bugun) }, '/sk/wallet': { data: { balances: { h2oCenti: 4000 } } } });
    let son: SkUstBarOzeti | undefined;
    const Okuyucu = () => {
      son = useUstBarOzeti();
      return null;
    };
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    let kok: ReactTestRenderer.ReactTestRenderer | undefined;
    await act(async () => {
      kok = ReactTestRenderer.create(
        <QueryClientProvider client={qc}>
          <Okuyucu />
        </QueryClientProvider>,
      );
    });
    await act(async () => {
      await new Promise(r => setTimeout(r, 0));
    });
    expect(son?.seri).toBe(12);
    sunucu({});
    await act(async () => {
      await qc.invalidateQueries();
      await new Promise(r => setTimeout(r, 0));
    });
    // Blok 268: çubuk `/sk/path`i de okur (deneme çipi); seri + H2O sayımı aynı kalır.
    const yollar = get.mock.calls.map(c => c[0]);
    expect(yollar.filter(y => y === '/intel/progress' || y === '/sk/wallet')).toHaveLength(4);
    expect(yollar.filter(y => y === '/sk/path')).toHaveLength(2);
    expect(get).toHaveBeenCalledTimes(6);
    expect(son?.seri).toBe(12);
    expect(son?.h2o).toBe('40');
    act(() => kok?.unmount());
    qc.clear();
  });
});

describe('üst çubuk H2O sunucudan (/sk/wallet balances.h2oCenti)', () => {
  it('4000 centi → "40" (sabit "-" değil)', async () => {
    sunucu({ '/sk/wallet': { data: { balances: { gold: 300, h2oCenti: 4000 } } } });
    expect((await oku()).h2o).toBe('40');
    expect(get).toHaveBeenCalledWith('/sk/wallet');
  });

  it('TR 123456 centi → "1.234,56"', async () => {
    mockDil = 'tr';
    sunucu({ '/sk/wallet': { data: { balances: { h2oCenti: 123456 } } } });
    expect((await oku()).h2o).toBe('1.234,56');
  });

  it('0 centi → "0" (gerçek sıfır gösterilir)', async () => {
    sunucu({ '/sk/wallet': { data: { balances: { h2oCenti: 0 } } } });
    expect((await oku()).h2o).toBe('0');
  });

  it('cüzdan modülü kapalı (403) → null (X114 D1: düğme çizilmez)', async () => {
    sunucu({ '/sk/wallet': { error: { status: 403, message: 'kapalı' } } });
    expect((await oku()).h2o).toBeNull();
  });

  it('balances yok → null', async () => {
    sunucu({ '/sk/wallet': { data: {} } });
    expect((await oku()).h2o).toBeNull();
  });
});

describe('h2oMetni (iOS `SKPaketParasi.metin` H2O kuralı)', () => {
  it.each([
    [4000, 'en', '40'],
    [1250, 'en', '12.50'],
    [1250, 'tr', '12,50'],
    [123456, 'en', '1,234.56'],
  ] as const)('%p centi (%s) → %s', (c, d, beklenen) => {
    expect(h2oMetni({ balances: { h2oCenti: c } }, d)).toBe(beklenen);
  });
  it.each([undefined, null, {}, { balances: null }, { balances: { h2oCenti: 1.5 } }, { balances: { h2oCenti: '40' } }])(
    'okunamayan %p → null',
    ham => expect(h2oMetni(ham, 'en')).toBeNull(),
  );
});
