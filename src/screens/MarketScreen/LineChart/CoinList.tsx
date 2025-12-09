import React, { useCallback, memo, useMemo } from 'react';
import { View, Text, Pressable, FlatList, ListRenderItem } from 'react-native';
import styles from './styles';
import { useFavorite } from '../../../hook/favorite/favorite.hook';
import { CoinListEntry, useCoinStore } from '../../../store/coinStore';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import StarIcon from '../../../assets/icons/star.svg';
import StarIconFill from '../../../assets/icons/star-fill.svg';
import SearchIcon from '../../../assets/icons/search.svg';
import { moderateScale } from '../../../utils/metrics';
import { useLiveTickerBatch } from '../../../hook/useLiveTicker';

// Yardımcı fonksiyon: Symbol'ü her yerde aynı şekilde normalize edelim
const getSymbolKey = (symbol: string) => {
  const clean = symbol.trim().toUpperCase();
  return clean.endsWith('USDT') ? clean : `${clean}USDT`;
};

const CoinList = () => {
  const { theme } = useTheme();
  const coins = useCoinStore(state => state.coinList);
  const selectedCoin = useCoinStore(state => state.selectedCoin);
  const setSelectedCoin = useCoinStore(state => state.setSelectedCoin);

  const { toggleFavorite, togglingCoin } = useFavorite();

  // 1. Sembol listesini oluştur
  const coinSymbols = useMemo(() => coins.map(coin => coin.symbol), [coins]);

  // 2. Batch hook ile hepsini dinle
  const livePrices = useLiveTickerBatch(coinSymbols);

  const selectedCoinEntry = useMemo(
    () => coins.find(coin => coin.symbol === selectedCoin) ?? null,
    [coins, selectedCoin],
  );
  const isSelectedFavorite = selectedCoinEntry?.isFavorite ?? false;

  const handleToggleFavorite = useCallback(() => {
    if (!selectedCoin) return;
    toggleFavorite(selectedCoin);
  }, [selectedCoin, toggleFavorite]);

  const handleSelect = useCallback(
    (symbol: string) => {
      setSelectedCoin(symbol);
    },
    [setSelectedCoin],
  );

  const handleSearchPress = useCallback(() => {
    console.log('Search icon pressed');
  }, []);

  const renderItem: ListRenderItem<CoinListEntry> = useCallback(
    ({ item }) => {
      // Temizlenmiş ve USDT eklenmiş key ile veriyi çekiyoruz
      const tickerKey = getSymbolKey(item.symbol);
      const ticker = livePrices[tickerKey];

      return (
        <CoinItem
          coin={item}
          isSelected={item.symbol === selectedCoin}
          onPress={() => handleSelect(item.symbol)}
          livePrice={ticker}
        />
      );
    },
    [handleSelect, selectedCoin, livePrices],
  );

  return (
    <View style={styles.coinListContainer}>
      <View style={styles.coinListHeader}>
        <Pressable
          style={[
            styles.favoriteStandaloneButton,
            {
              borderColor: isSelectedFavorite
                ? theme.colors.secondary
                : theme.colors.text.muted2,
            },
          ]}
          onPress={handleToggleFavorite}
          disabled={!selectedCoin || togglingCoin === selectedCoin}
        >
          {isSelectedFavorite ? (
            <StarIconFill color={theme.colors.secondary} />
          ) : (
            <StarIcon color={theme.colors.text.muted} />
          )}
        </Pressable>
      </View>
      <FlatList
        horizontal
        data={coins}
        keyExtractor={item => item.symbol}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.coinList}
      />
      <Pressable style={styles.searchButtonWrapper} onPress={handleSearchPress}>
        <SearchIcon
          width={moderateScale(24)}
          height={moderateScale(24)}
          fill={theme.colors.onBackground}
        />
      </Pressable>
    </View>
  );
};

export default CoinList;

// --- COIN ITEM ---

type CoinItemProps = {
  coin: CoinListEntry;
  isSelected: boolean;
  onPress: () => void;
  // LivePrice tipi hook'tan gelenle uyumlu olmalı
  livePrice?: {
    price: number;
    formattedPrice: string; // <-- Önceden formatlanmış veri buradan geliyor
    changePercent: number;
    isFallback: boolean;
  };
};

const CoinItem = memo(
  ({ coin, isSelected, onPress, livePrice }: CoinItemProps) => {
    const { theme } = useTheme();

    const backgroundColor = isSelected
      ? theme.colors.surface
      : theme.colors.background;
    const fontFamily = isSelected ? 'DMSans-Bold' : 'DMSans-Regular';

    // Sadece görüntüleme formatı (Sadece $ ekliyoruz)
    const priceDisplay = useMemo(() => {
      if (!livePrice || livePrice.isFallback || !livePrice.formattedPrice) {
        return '-';
      }
      return `$${livePrice.formattedPrice}`;
    }, [livePrice]);

    return (
      <Pressable
        style={[styles.coinItem, { backgroundColor }]}
        onPress={onPress}
      >
        <View style={styles.coinItemHeader}>
          <Text style={[styles.coinSymbol, { fontFamily }]}>{coin.symbol}</Text>
        </View>
        <View
          style={{
            borderBottomWidth: isSelected ? 1 : 0,
            borderBottomColor: theme.colors.secondary,
            width: '100%',
          }}
        />
        <Text style={styles.coinPricePlaceholder}>{priceDisplay}</Text>
      </Pressable>
    );
  },
);
