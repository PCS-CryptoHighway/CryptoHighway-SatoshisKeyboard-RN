/**
 * CH 1.3 yüzeyleri: P1X defteri sanal $ olarak basılır (RN-p1x-ch 2026-10-08).
 * Teminat girdisi oyuncuya sanal $, mağazaya P1X; kart hook'ları teminat/boyut/PnL'yi
 * `p1xKisa`/`p1xIsaretli` ile, fiyatları gerçek $ olarak basar.
 */
import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mockDil = { dil: 'en' };
jest.mock('i18next', () => ({
  get language() {
    return mockDil.dil;
  },
  t: (k: string) => k,
}));
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string, o?: Record<string, unknown>) => (o ? `${k} ${JSON.stringify(o)}` : k) }),
}));
jest.mock('../../src/components/SliderControl', () => () => null);
jest.mock('../../src/hook/useLiveTicker', () => ({ useLiveTicker: () => ({ price: 0, formattedPrice: '0' }) }));

import MarginSection from '../../src/screens/CreateOrderScreen/components/MarginSection';
import OrderSummaryRow from '../../src/screens/CreateOrderScreen/components/OrderSummaryRow';
import MarginInput from '../../src/screens/MarketScreen/Action/MarginInput';
import { useHistoryCard } from '../../src/screens/TerminalScreen/components/TradeCards/HistoryCard/useHistoryCard';
import { usePositionCard } from '../../src/screens/TerminalScreen/components/TradeCards/PositionCard/usePositionCard';
import { useOrderCard } from '../../src/screens/TerminalScreen/components/TradeCards/OrderCard/useOrderCard';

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
const girdi = (r: R) => r.root.find(n => (n.type as unknown) === 'TextInput');

beforeEach(() => {
  mockDil.dil = 'en';
});
afterEach(() => {
  act(() => son?.unmount());
  son = undefined;
});

describe('CreateOrder · MarginSection', () => {
  it('girdi P1X değil sanal $ gösterir; oyuncunun yazdığı $ mağazaya P1X gider', async () => {
    const degisti = jest.fn();
    const r = await ciz(
      <MarginSection marginUsd="1000" sliderValue={1} walletBalance="$10,000.00" onMarginChange={degisti} onSliderChange={jest.fn()} />,
    );
    expect(girdi(r).props.value).toBe('10.00');
    expect(girdi(r).props.keyboardType).toBe('decimal-pad');
    act(() => girdi(r).props.onChangeText('25.5'));
    expect(degisti).toHaveBeenLastCalledWith('2550');
    expect(metin(r)).toContain('createOrder.balance {"balance":"$10,000.00"}');
    expect(metin(r)).not.toMatch(/\bUSD\b/);
  });
  it('TR: girdi ondalığı virgül', async () => {
    mockDil.dil = 'tr';
    const r = await ciz(
      <MarginSection marginUsd="1050" sliderValue={1} walletBalance="—" onMarginChange={jest.fn()} onSliderChange={jest.fn()} />,
    );
    expect(girdi(r).props.value).toBe('10,50');
  });
});

describe('Market · MarginInput', () => {
  it('P1X değeri sanal $ olarak; yazılan $ → P1X', async () => {
    const degisti = jest.fn();
    const r = await ciz(<MarginInput value="123456" onChange={degisti} />);
    expect(girdi(r).props.value).toBe('1234.56');
    act(() => girdi(r).props.onChangeText('7'));
    expect(degisti).toHaveBeenLastCalledWith('700');
  });
});

describe('CreateOrder · OrderSummaryRow', () => {
  it('boyut = teminat × kaldıraç sanal $; coin adedi gerçek $ teminatla (÷100)', async () => {
    const r = await ciz(
      <OrderSummaryRow symbol="BTCUSDT" marginUsd="100000" leverage={5} orderType="MARKET" currentPrice={50000} estLiqPrice="$40,000" />,
    );
    // 100000 P1X = $1,000 × 5 = $5,000 → 0.1 BTC
    expect(metin(r)).toContain('$5,000.00');
    expect(metin(r)).toContain('0.1000 BTC');
    expect(metin(r)).not.toContain('$500000.00');
  });
});

const HookCiz = ({ hook }: { hook: () => unknown }) => {
  sonuc = hook();
  return null;
};
let sonuc: any;
const istemciler: QueryClient[] = [];
afterEach(() => istemciler.splice(0).forEach(q => q.clear()));
const istemciyle = (anahtar: string, satir: object) => {
  const qc = new QueryClient({ defaultOptions: { queries: { gcTime: 0 } } });
  istemciler.push(qc);
  qc.setQueryData(['market-feed', anahtar], { pages: [{ data: [satir] }] });
  return qc;
};

describe('TradeCards hook\'ları', () => {
  const ortak = { id: 'x', symbol: 'BTCUSDT', side: 'LONG', leverage: 5, entryPrice: '50000', liquidationPrice: '40000' };
  it('geçmiş: teminat/boyut kısa sanal $, PnL işaretli sanal $; fiyat gerçek $', async () => {
    const qc = istemciyle('trades', { ...ortak, marginUsd: '100000', sizeUsd: '500000', pnlUsd: '-2550', closePrice: '49000' });
    await ciz(
      <QueryClientProvider client={qc}>
        <HookCiz hook={() => useHistoryCard('x')} />
      </QueryClientProvider>,
    );
    expect(sonuc.formatted.value).toBe('$1K');
    expect(sonuc.formatted.size).toBe('$5K');
    expect(sonuc.formatted.pnlUsd).toBe('-$25.50');
    expect(sonuc.formatted.entryPrice).toContain('$50');
  });
  it('pozisyon: canlı fiyat yokken PnL anlık görüntüden, sanal $', async () => {
    const qc = istemciyle('positions', { ...ortak, marginUsd: '100000', sizeUsd: '500000', pnlUsd: '1234' });
    await ciz(
      <QueryClientProvider client={qc}>
        <HookCiz hook={() => usePositionCard('x')} />
      </QueryClientProvider>,
    );
    expect(sonuc.formatted.value).toBe('$1K');
    expect(sonuc.formatted.pnlUsd).toBe('+$12.34');
  });
  it('emir: teminat/boyut TR kısa', async () => {
    mockDil.dil = 'tr';
    const qc = istemciyle('orders', { ...ortak, price: '50000', marginUsd: '250000', sizeUsd: '1250000' });
    await ciz(
      <QueryClientProvider client={qc}>
        <HookCiz hook={() => useOrderCard('x')} />
      </QueryClientProvider>,
    );
    expect(sonuc.formatted.value).toBe('$2,5 B');
    expect(sonuc.formatted.size).toBe('$12,5 B');
  });
});
