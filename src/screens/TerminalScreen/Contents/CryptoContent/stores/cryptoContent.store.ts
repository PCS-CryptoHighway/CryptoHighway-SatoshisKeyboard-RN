import { create } from 'zustand';
import { CryptoTradeFilter } from '../types';
import { DEFAULT_CRYPTO_TRADE_FILTER, DEFAULT_CRYPTO_SYMBOL, DEFAULT_CRYPTO_INTERVAL } from '../services/cryptoContent.service';

type CryptoContentStore = {
  tradeFilter: CryptoTradeFilter;
  setTradeFilter: (value: CryptoTradeFilter) => void;
  selectedSymbol: string;
  setSelectedSymbol: (symbol: string) => void;
  selectedInterval: string;
  setSelectedInterval: (interval: string) => void;
};

export const useCryptoContentStore = create<CryptoContentStore>(set => ({
  tradeFilter: DEFAULT_CRYPTO_TRADE_FILTER,
  setTradeFilter: tradeFilter => set({ tradeFilter }),
  selectedSymbol: DEFAULT_CRYPTO_SYMBOL,
  setSelectedSymbol: selectedSymbol => set({ selectedSymbol }),
  selectedInterval: DEFAULT_CRYPTO_INTERVAL,
  setSelectedInterval: selectedInterval => set({ selectedInterval }),
}));
