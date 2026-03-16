import { TimeOption } from '../../../MarketScreen/LineChart/Time';

export type CryptoTradeFilter = 'positions' | 'orders' | 'trades';

export type CryptoContentState = {
  tradeFilter: CryptoTradeFilter;
  selectedTime: TimeOption;
  isChartActive: boolean;
  selectedSymbol: string;
  selectedInterval: string;
};
