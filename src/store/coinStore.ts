import { create } from 'zustand';
import { POPULAR_COINS } from '../constants/coins';

export type CoinListEntry = {
  symbol: string;
  isFavorite: boolean;
};

type CoinStoreState = {
  favorites: string[];
  coinList: CoinListEntry[];
  selectedCoin: string | null;
  setFavorites: (favorites: string[]) => void;
  setSelectedCoin: (symbol: string) => void;
  applyOptimisticFavorite: (symbol: string, shouldFavorite: boolean) => void;
};

const DEFAULT_SELECTED = POPULAR_COINS[0];

export const normalizeCoinSymbol = (symbol: string) =>
  symbol.trim().toUpperCase();

const dedupeSymbols = (symbols: string[]) => {
  const seen = new Set<string>();
  const list: string[] = [];
  symbols.forEach(symbol => {
    const normalized = normalizeCoinSymbol(symbol);
    if (!normalized || seen.has(normalized)) {
      return;
    }
    seen.add(normalized);
    list.push(normalized);
  });
  return list;
};

const buildCoinList = (
  favorites: string[],
  selectedCoin: string | null,
): CoinListEntry[] => {
  const normalizedFavorites = dedupeSymbols(favorites);
  const tail = POPULAR_COINS.filter(
    symbol => !normalizedFavorites.includes(symbol),
  );

  const combined = [...normalizedFavorites, ...tail];
  if (selectedCoin) {
    const normalized = normalizeCoinSymbol(selectedCoin);
    if (!combined.includes(normalized)) {
      combined.push(normalized);
    }
  }

  return combined.map(symbol => ({
    symbol,
    isFavorite: normalizedFavorites.includes(symbol),
  }));
};

export const useCoinStore = create<CoinStoreState>(set => ({
  favorites: [],
  selectedCoin: DEFAULT_SELECTED,
  coinList: buildCoinList([], DEFAULT_SELECTED),
  setFavorites: favoriteCoins => {
    const normalizedFavorites = dedupeSymbols(favoriteCoins);
    set(state => {
      const nextSelected =
        state.selectedCoin ?? normalizedFavorites[0] ?? DEFAULT_SELECTED;

      return {
        favorites: normalizedFavorites,
        selectedCoin: nextSelected,
        coinList: buildCoinList(normalizedFavorites, nextSelected),
      };
    });
  },
  setSelectedCoin: symbol => {
    const normalized = normalizeCoinSymbol(symbol);
    set(state => ({
      selectedCoin: normalized,
      coinList: buildCoinList(state.favorites, normalized),
    }));
  },
  applyOptimisticFavorite: (symbol, shouldFavorite) => {
    const normalized = normalizeCoinSymbol(symbol);
    set(state => {
      const favorites = shouldFavorite
        ? state.favorites.includes(normalized)
          ? state.favorites
          : [...state.favorites, normalized]
        : state.favorites.filter(item => item !== normalized);

      const nextSelected =
        state.selectedCoin ?? favorites[0] ?? DEFAULT_SELECTED;

      return {
        favorites,
        selectedCoin: nextSelected,
        coinList: buildCoinList(favorites, nextSelected),
      };
    });
  },
}));
