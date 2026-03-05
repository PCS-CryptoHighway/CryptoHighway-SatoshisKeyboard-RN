import { create } from 'zustand';
import { CryptoTradeFilter } from '../types';
import { DEFAULT_CRYPTO_TRADE_FILTER } from '../services/cryptoContent.service';

type CryptoContentStore = {
  tradeFilter: CryptoTradeFilter;
  setTradeFilter: (value: CryptoTradeFilter) => void;
};

export const useCryptoContentStore = create<CryptoContentStore>(set => ({
  tradeFilter: DEFAULT_CRYPTO_TRADE_FILTER,
  setTradeFilter: tradeFilter => set({ tradeFilter }),
}));
