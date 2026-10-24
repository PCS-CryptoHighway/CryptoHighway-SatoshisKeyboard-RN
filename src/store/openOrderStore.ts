import { create } from 'zustand';
import { IOrderCreate } from '../services/market/market.types';
import { girdiKanonik } from '../sk/terminal/bicim';

type Side = IOrderCreate['side'];
type OrderType = IOrderCreate['type'];

const sanitizeDecimalString = (value: string) => girdiKanonik(value);
const sanitizeIntegerString = (value: string) =>
  value.replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '') || '0';

const DEFAULT_STATE = {
  side: 'LONG' as Side,
  type: 'MARKET' as OrderType,
  leverage: 1,
  marginUsd: '1',
  price: '',
};

type OpenOrderState = typeof DEFAULT_STATE & {
  symbol: string | null;
  mode: 'MARKET';
  setSymbol: (symbol: string | null) => void;
  setSide: (side: Side) => void;
  setType: (type: OrderType) => void;
  setLeverage: (leverage: number) => void;
  setMarginUsd: (marginUsd: string) => void;
  setPrice: (price: string) => void;
  patch: (partial: Partial<OpenOrderState>) => void;
  reset: (options?: { keepSymbol?: boolean }) => void;
};

export const useOpenOrderStore = create<OpenOrderState>(set => ({
  symbol: null,
  mode: 'MARKET',
  ...DEFAULT_STATE,
  setSymbol: symbol => set({ symbol }),
  setSide: side => set({ side }),
  setType: type => set({ type }),
  setLeverage: leverage => {
    const clamped = Math.max(1, Math.min(1000, Math.round(leverage)));
    set({ leverage: clamped });
  },
  setMarginUsd: value => {
    const sanitized = sanitizeIntegerString(value);
    set({ marginUsd: sanitized });
  },
  setPrice: value => {
    const sanitized = sanitizeDecimalString(value);
    set({ price: sanitized });
  },
  patch: partial => set(state => ({ ...state, ...partial })),
  reset: options =>
    set(state => ({
      symbol: options?.keepSymbol ? state.symbol : null,
      mode: 'MARKET',
      ...DEFAULT_STATE,
    })),
}));
