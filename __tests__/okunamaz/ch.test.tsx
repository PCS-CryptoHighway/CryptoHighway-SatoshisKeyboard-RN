/**
 * OKUNAMAZSA 0 DEĞİL — Classic CH yüzeyleri (RN-okunamaz 2026-10-08; iOS
 * `gold_bakiye_bicimi_guard` · ZeroLaw para yüzeyi sınırı).
 *
 * Kural: `useUserItem` `data === undefined` = okunmadı → `—` · `data === null` =
 * sunucu cevap verdi, satır yok (Server `quantity > 0` süzer) → gerçek 0. Sayfalı
 * envanter: liste okunmadıysa ya da satır bulunamadı ama sonraki sayfa varsa `—`.
 * Cüzdan okunmadıysa bakiye `—`, `$0.00` değil.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

jest.mock('i18next', () => ({ language: 'en', t: (k: string) => k }));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string, o?: Record<string, unknown>) => (o ? `${k} ${JSON.stringify(o)}` : k) }),
}));

const mockCuzdan: { data: unknown } = { data: undefined };
const mockAltin: { data: unknown } = { data: undefined };
const mockKalemler: { data: unknown; hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: jest.Mock } = {
  data: undefined,
  hasNextPage: false,
  isFetchingNextPage: false,
  fetchNextPage: jest.fn(),
};
jest.mock('../../src/hook/profile/profile.hook', () => ({ useWallet: () => mockCuzdan }));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({
  useUserItem: () => mockAltin,
  useUserItems: () => mockKalemler,
}));
const mockMaliyet: { data: unknown } = { data: undefined };
const mockHasat = { mutateAsync: jest.fn(), isPending: false };
jest.mock('../../src/hook/market/market.hook', () => ({
  useHarvestProfitsCost: () => ({ data: mockMaliyet.data, refetch: async () => ({ data: mockMaliyet.data }), isFetching: false }),
  useHarvestProfits: () => mockHasat,
  useMarketFeed: () => ({ data: undefined }),
}));
jest.mock('../../src/hook/marketplace/marketplace.hook', () => ({
  useTradePairs: () => ({ data: undefined }),
  useMarketQuote: () => ({ data: undefined, isLoading: false }),
}));
const mockSheet = { open: jest.fn() };
jest.mock('../../src/store/sheetStore', () => ({ SheetAPI: { open: (...a: unknown[]) => mockSheet.open(...a) } }));
jest.mock('../../src/components/Sheet/TradePairListBody', () => ({ TradePairListBody: () => null }));

import CaravanHeader from '../../src/screens/TerminalScreen/Contents/CaravanContent/components/CaravanHeader';
import TradesFilter from '../../src/screens/TerminalScreen/Contents/CryptoContent/components/TradesFilter';
import PayAsset from '../../src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/PayAsset';
import ReceiveAsset from '../../src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/ReceiveAsset';
import { useTerminalStore } from '../../src/screens/TerminalScreen/store/terminalStore';
import { useCryptoContentStore } from '../../src/screens/TerminalScreen/Contents/CryptoContent/stores/cryptoContent.store';

type R = ReactTestRenderer.ReactTestRenderer;
const metin = (r: R): string =>
  r.root
    .findAll(n => (n.type as unknown) === 'Text')
    .map(n => [n.props.children].flat(9).filter(c => typeof c === 'string' || typeof c === 'number').join(''))
    .join(' | ');
let son: R | undefined;
const ciz = async (el: React.ReactElement): Promise<R> => {
  await act(async () => {
    son = ReactTestRenderer.create(el);
  });
  return son!;
};
const sayfa = (data: unknown[]) => ({ pages: [{ data }] });

const CIFT = {
  id: 'p1',
  baseItemId: 'it-base',
  baseItemName: 'IRON',
  baseItemImageUrl: null,
  quoteAsset: 'ITEM',
  quoteItemId: 'it-quote',
  quoteItemName: 'WOOD',
  quoteItemImageUrl: null,
  lastPrice: '1',
};
const USD_CIFT = { ...CIFT, quoteAsset: 'USD', quoteItemName: 'USD' };

beforeEach(() => {
  mockCuzdan.data = undefined;
  mockAltin.data = undefined;
  mockKalemler.data = undefined;
  mockKalemler.hasNextPage = false;
  mockKalemler.isFetchingNextPage = false;
  mockKalemler.fetchNextPage.mockClear();
  mockMaliyet.data = undefined;
  mockSheet.open.mockClear();
  mockHasat.mutateAsync.mockReset();
  useTerminalStore.setState({ selectedPair: CIFT as never, tradeMode: 'BUY', quantity: 0 } as never);
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

describe('CaravanHeader', () => {
  it('Gold okunmadı → "— GOLD" (0 GOLD değil); cüzdan okunmadı → "—" ($0.00 değil)', async () => {
    const r = await ciz(<CaravanHeader />);
    expect(metin(r)).toContain('— GOLD');
    expect(metin(r)).not.toMatch(/\b0 GOLD/);
    expect(metin(r)).not.toContain('0.00');
  });
  it('Gold satırı yok (null) → gerçek 0 GOLD', async () => {
    mockAltin.data = null;
    const r = await ciz(<CaravanHeader />);
    expect(metin(r)).toContain('0 GOLD');
  });
  it('bakiye P1X defterinden sanal $: 1000 P1X → $10.00 (ham sayı $ diye basılmaz)', async () => {
    mockCuzdan.data = { usdBalance: '1000' };
    mockAltin.data = { quantity: 12 };
    const r = await ciz(<CaravanHeader />);
    expect(metin(r)).toContain('$10.00');
    expect(metin(r)).not.toContain('$1000.00');
    expect(metin(r)).toContain('12 GOLD');
  });
});

describe('TradesFilter · hasat yetersiz Gold diyaloğu', () => {
  const hasatDiyalogu = async (): Promise<string> => {
    useCryptoContentStore.setState({ tradeFilter: 'positions' });
    mockHasat.mutateAsync.mockImplementation(async (_: unknown, o: { onError: (e: unknown) => void }) => o.onError({ code: 'INSUFFICIENT_GOLD' }));
    const r = await ciz(<TradesFilter />);
    const dugme = r.root.findAll(n => typeof n.props.onPress === 'function' && metin({ root: n } as never).includes('trades.harvest.button'))[0];
    await act(async () => {
      await dugme.props.onPress();
    });
    const ilk = mockSheet.open.mock.calls[0][1] as { primary: { onPress: () => Promise<void> } };
    await act(async () => {
      await ilk.primary.onPress();
    });
    return (mockSheet.open.mock.calls[1][1] as { message: string }).message;
  };
  it('Gold okunmadı → "available" —, maliyet okunmadı → "required" — (0 uydurulmaz)', async () => {
    mockMaliyet.data = { fee: {}, harvested: 2, totalProfitUsd: '5' };
    const m2 = await hasatDiyalogu();
    expect(m2).toContain('"required":"—"');
    expect(m2).toContain('"available":"—"');
  });
  it('Gold satırı yok (null) → available 0 (gerçek)', async () => {
    mockAltin.data = null;
    mockMaliyet.data = { fee: { GOLD: 5 }, harvested: 2, totalProfitUsd: '5' };
    const m = await hasatDiyalogu();
    expect(m).toContain('"required":5');
    expect(m).toContain('"available":0');
  });
});

describe('Merchant PayAsset · ReceiveAsset', () => {
  it('envanter okunmadı → bakiye "—" (BUY: ödenen kalem · alınan kalem)', async () => {
    const p = await ciz(<PayAsset />);
    expect(metin(p)).toContain('—');
    act(() => p.unmount());
    const r = await ciz(<ReceiveAsset />);
    expect(metin(r)).toContain('—');
  });
  it('envanter TAM okundu, satır yok → gerçek 0', async () => {
    mockKalemler.data = sayfa([{ itemId: 'baska', availableQuantity: 4 }]);
    const p = await ciz(<PayAsset />);
    expect(metin(p)).toMatch(/(^| )0( |$)/);
    expect(metin(p)).not.toContain('—');
    act(() => p.unmount());
    const r = await ciz(<ReceiveAsset />);
    expect(metin(r)).not.toContain('—');
  });
  it('satır bulunamadı ama sonraki sayfa var → "—" ve sonraki sayfa istenir', async () => {
    mockKalemler.data = sayfa([{ itemId: 'baska', availableQuantity: 4 }]);
    mockKalemler.hasNextPage = true;
    const p = await ciz(<PayAsset />);
    expect(metin(p)).toContain('—');
    expect(mockKalemler.fetchNextPage).toHaveBeenCalled();
  });
  it('satır bulundu → miktarı', async () => {
    mockKalemler.data = sayfa([
      { itemId: 'it-quote', availableQuantity: 7 },
      { itemId: 'it-base', availableQuantity: 3 },
    ]);
    const p = await ciz(<PayAsset />);
    expect(metin(p)).toContain('7');
    act(() => p.unmount());
    const r = await ciz(<ReceiveAsset />);
    expect(metin(r)).toContain('3');
  });
  it('SELL: ödenen taban kalem okunmadı → "—"; USD alınan cüzdan okunmadı → "—"', async () => {
    useTerminalStore.setState({ selectedPair: USD_CIFT as never, tradeMode: 'SELL' } as never);
    const p = await ciz(<PayAsset />);
    expect(metin(p)).toContain('—');
    act(() => p.unmount());
    const r = await ciz(<ReceiveAsset />);
    // Sağdaki "$0.00" miktar 0'ın maliyetidir (gerçek); bakiye satırı "—".
    expect(metin(r)).toContain('—');
  });
  it('SELL kalem karşılığı: alınan kalem okunmadı → "—"; tam liste + satır yok → 0; satır → miktar', async () => {
    useTerminalStore.setState({ selectedPair: CIFT as never, tradeMode: 'SELL' } as never);
    let r = await ciz(<ReceiveAsset />);
    expect(metin(r)).toContain('—');
    act(() => r.unmount());
    mockKalemler.data = sayfa([{ itemId: 'baska', availableQuantity: 4 }]);
    r = await ciz(<ReceiveAsset />);
    expect(metin(r)).not.toContain('—');
    act(() => r.unmount());
    mockKalemler.data = sayfa([{ itemId: 'it-quote', availableQuantity: 9 }]);
    r = await ciz(<ReceiveAsset />);
    expect(metin(r)).toContain('9');
  });
  it('BUY USD: ödenen cüzdan okunmadı → "—" (0.00 değil)', async () => {
    useTerminalStore.setState({ selectedPair: USD_CIFT as never, tradeMode: 'BUY' } as never);
    const p = await ciz(<PayAsset />);
    expect(metin(p)).toContain('—');
    expect(metin(p)).not.toContain('0.00');
  });
});
