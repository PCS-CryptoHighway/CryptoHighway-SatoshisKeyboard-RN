import { BinanceInterval } from '../../../../services/binance/binance.service';

export type TimeOption = BinanceInterval;

export type CryptoTradeFilter = 'positions' | 'orders' | 'trades';

export type CryptoContentState = {
  tradeFilter: CryptoTradeFilter;
  selectedTime: TimeOption;
  isChartActive: boolean;
  selectedSymbol: string;
  selectedInterval: string;
};
