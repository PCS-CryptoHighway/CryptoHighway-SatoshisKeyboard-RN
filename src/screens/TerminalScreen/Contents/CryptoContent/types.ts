import { PazarAraligi } from '../../../../providers/Price/araliklar';

export type TimeOption = PazarAraligi;

export type CryptoTradeFilter = 'positions' | 'orders' | 'trades';

export type CryptoContentState = {
  tradeFilter: CryptoTradeFilter;
  selectedTime: TimeOption;
  isChartActive: boolean;
  selectedSymbol: string;
  selectedInterval: string;
};
