/**
 * Eşya pazarı P1X çifti sanal $ (RN-merchant-p1x 2026-10-08). Server çifti
 * `quoteAsset:'P1X'`, `quoteItemName:'P1X'` ile gönderir; fiyat ve toplam P1X
 * defteridir (100 P1X = $1). Oyuncu "P1X" adını ya da ham defter sayısını görmez;
 * limit fiyatını sanal $ yazar, store P1X tutar.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

const mockDil = { dil: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.dil;
  },
  t: (k: string) => k,
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (k: string, o?: Record<string, unknown>) => (o ? `${k} ${JSON.stringify(o)}` : k),
    i18n: { language: 'en' },
  }),
}));
const mockCuzdan: { data: unknown } = { data: undefined };
jest.mock('../../src/hook/profile/profile.hook', () => ({ useWallet: () => mockCuzdan }));
jest.mock('../../src/hook/inventory/inventory.hook', () => ({
  useUserItem: () => ({ data: undefined }),
  useUserItems: () => ({ data: { pages: [{ data: [] }] }, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: jest.fn() }),
}));
jest.mock('../../src/hook/marketplace/marketplace.hook', () => ({
  useTradePairs: () => ({ data: undefined }),
  useMarketQuote: () => ({ data: undefined, isLoading: false }),
  useMarketSnapshot: () => ({ data: undefined }),
}));
jest.mock('../../src/store/sheetStore', () => ({ SheetAPI: { open: jest.fn() } }));
jest.mock('../../src/components/Sheet/TradePairListBody', () => ({ TradePairListBody: () => null }));
const mockIslem: { trade: unknown } = { trade: undefined };
jest.mock('@react-navigation/native', () => ({ useRoute: () => ({ params: { trade: mockIslem.trade } }) }));
jest.mock('../../src/hooks/useAppNavigation', () => ({ useAppNavigation: () => ({ goBack: jest.fn(), navigateTo: jest.fn() }) }));
jest.mock('../../src/components/Button', () => () => null);
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));

import ItemDescription from '../../src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/ItemDescription';
import PayAsset from '../../src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/PayAsset';
import ReceiveAsset from '../../src/screens/TerminalScreen/Contents/MerchantContent/components/InformationDisplay/ReceiveAsset';
import TradePairItem from '../../src/screens/ProScreen/Contents/MerchantProContent/components/TradePairItem';
import MarketItemCard from '../../src/screens/TerminalScreen/Contents/CaravanContent/components/MarketItemCard';
import SwapDetailScreen from '../../src/screens/SwapDetailScreen';
import LimitForm from '../../src/screens/LimitOrderScreen/LimitForm';
import OrderSummary from '../../src/screens/LimitOrderScreen/OrderSummary';
import LimitOrderAction from '../../src/screens/LimitOrderScreen/Action';
import Numpad from '../../src/components/Numpad';
import { useTerminalStore } from '../../src/screens/TerminalScreen/store/terminalStore';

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

// Server'ın gönderdiği biçim (`trade.pair.service.ts` `mapToTradePairView`).
const P1X_CIFT = {
  id: 'p1',
  baseItemId: 'it-iron',
  baseItemName: 'IRON',
  baseItemImageUrl: null,
  quoteAsset: 'P1X',
  quoteItemId: null,
  quoteItemName: 'P1X',
  quoteItemImageUrl: null,
  status: 'ACTIVE',
  minQuantity: 1,
  lastPrice: '1250',
  volume24h: '123456',
  priceChange24h: '1.5',
  high24h: null,
  low24h: null,
};
const GOLD_CIFT = { ...P1X_CIFT, id: 'g1', quoteAsset: 'ITEM', quoteItemId: 'it-gold', quoteItemName: 'Gold', lastPrice: '12' };

const p1xYok = (r: R) => expect(metin(r)).not.toMatch(/P1X/);

beforeEach(() => {
  mockDil.dil = 'en';
  mockCuzdan.data = { mode: 'CROSS', usdBalance: '300000', poolBalances: [{ pool: 'MAIN', usdBalance: '300000' }] };
  useTerminalStore.setState({ selectedPair: P1X_CIFT as never, tradeMode: 'BUY', quantity: 0, limitPrice: 0, activeFilter: 'merchant' } as never);
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

describe('Merchant PayAsset · ReceiveAsset (P1X çifti)', () => {
  it('BUY: ödenen ad VIRTUAL $, bakiye P1X ÷100; "P1X" yok', async () => {
    const r = await ciz(<PayAsset />);
    expect(metin(r)).toContain('VIRTUAL $');
    p1xYok(r);
  });
  it('SELL: alınan ad VIRTUAL $, maliyet adet × P1X fiyatı ÷100 ($ bir kez)', async () => {
    useTerminalStore.setState({ tradeMode: 'SELL', quantity: 2 } as never);
    const r = await ciz(<ReceiveAsset />);
    expect(metin(r)).toContain('VIRTUAL $');
    expect(metin(r)).toContain('$25.00');
    expect(metin(r)).not.toContain('$2,500.00');
    // Cüzdan bakiyesi P1X defteri: 300000 → $3,000.00 (ham 300,000.00 değil).
    expect(metin(r)).toContain('$3,000.00');
    p1xYok(r);
  });
  it('ItemDescription: piyasa modunda son fiyat sanal $ (1250 P1X → $12.50)', async () => {
    const r = await ciz(<ItemDescription />);
    expect(metin(r)).toContain('$12.50');
    expect(metin(r)).not.toContain('$1,250');
    p1xYok(r);
  });
  it('TR: SANAL $ ve TR ayraç', async () => {
    mockDil.dil = 'tr';
    useTerminalStore.setState({ tradeMode: 'SELL', quantity: 200 } as never);
    const r = await ciz(<ReceiveAsset />);
    expect(metin(r)).toContain('SANAL $');
    expect(metin(r)).toContain('$2.500,00');
    p1xYok(r);
  });
});

describe('Pro liste · Caravan kartı', () => {
  it('TradePairItem: fiyat $12.50, kota VIRTUAL $, hacim kısa sanal $', async () => {
    const r = await ciz(
      <TradePairItem item={P1X_CIFT as never} onPress={jest.fn()} textColor="#fff" mutedColor="#888" upColor="#0f0" downColor="#f00" />,
    );
    expect(metin(r)).toContain('$12.50');
    expect(metin(r)).toContain('VIRTUAL $');
    expect(metin(r)).toContain('$1.2K');
    expect(metin(r)).not.toContain('$1,250.00');
    p1xYok(r);
  });
  it('TradePairItem: Gold çifti $ basmaz', async () => {
    const r = await ciz(
      <TradePairItem item={GOLD_CIFT as never} onPress={jest.fn()} textColor="#fff" mutedColor="#888" upColor="#0f0" downColor="#f00" />,
    );
    expect(metin(r)).toContain('Gold');
    expect(metin(r)).not.toContain('$');
  });
  it('MarketItemCard: P1X çifti sanal $ fiyat; TR', async () => {
    mockDil.dil = 'tr';
    const r = await ciz(<MarketItemCard pair={P1X_CIFT as never} />);
    expect(metin(r)).toContain('$12,50');
    expect(metin(r)).toContain('SANAL $');
    p1xYok(r);
  });
});

describe('Swap detayı (işlem kotayı adla taşır: `?? "P1X"`)', () => {
  it('alıcı: ödenen -$25.00, oran sanal $; "P1X" yok', async () => {
    mockIslem.trade = {
      id: 't1',
      price: '1250',
      quantity: 2,
      totalAmount: '2500',
      executedAt: '2026-10-08T10:00:00Z',
      baseItemName: 'IRON',
      baseItemImageUrl: null,
      quoteItemName: 'P1X',
      quoteItemImageUrl: null,
      role: 'buyer',
    };
    const r = await ciz(<SwapDetailScreen />);
    expect(metin(r)).toContain('-$25.00');
    expect(metin(r)).toContain('1 IRON = $12.50');
    expect(metin(r)).toContain('VIRTUAL $');
    p1xYok(r);
  });
});

describe('Limit emri: oyuncu sanal $ yazar, store P1X', () => {
  it('LimitForm + OrderSummary: tetik fiyatı sanal $ (store 1250 P1X → $12.50)', async () => {
    useTerminalStore.setState({ limitPrice: 1250 } as never);
    const f = await ciz(<LimitForm />);
    expect(metin(f)).toContain('$12.50');
    p1xYok(f);
    act(() => f.unmount());
    const o = await ciz(<OrderSummary />);
    expect(metin(o)).toContain('$12.50');
    p1xYok(o);
  });
  it('numpad "1","2",",","5" → store 1250 P1X; geri sil → 1200; temizle → 0', async () => {
    const r = await ciz(<LimitOrderAction />);
    const bas = (v: string) => act(() => r.root.findByType(Numpad).props.onPress(v));
    bas('1');
    bas('2');
    bas(',');
    bas('5');
    expect(useTerminalStore.getState().limitPrice).toBe(1250);
    bas('BACKSPACE');
    expect(useTerminalStore.getState().limitPrice).toBe(1200);
    bas('CLEAR');
    expect(useTerminalStore.getState().limitPrice).toBe(0);
  });
  it('numpad yüzde: son fiyat 1250 P1X × 1,05 → tam P1X', async () => {
    const r = await ciz(<LimitOrderAction />);
    act(() => r.root.findByType(Numpad).props.onPress('+5%'));
    expect(useTerminalStore.getState().limitPrice).toBe(1313);
  });
  it('eşya çiftinde birim aynen (×100 yok)', async () => {
    useTerminalStore.setState({ selectedPair: GOLD_CIFT as never } as never);
    const r = await ciz(<LimitOrderAction />);
    act(() => r.root.findByType(Numpad).props.onPress('1'));
    act(() => r.root.findByType(Numpad).props.onPress('2'));
    expect(useTerminalStore.getState().limitPrice).toBe(12);
  });
});
