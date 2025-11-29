import React, { useCallback, memo, useMemo } from 'react';
import { View, Text, Pressable, FlatList, ListRenderItem } from 'react-native';
import styles from './styles';
import { useFavorite } from '../../../hook/favorite/favorite.hook';
import { CoinListEntry, useCoinStore } from '../../../store/coinStore';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import StarIcon from '../../../assets/icons/star.svg';
import StarIconFill from '../../../assets/icons/star-fill.svg';
import SearchIcon from '../../../assets/icons/search.svg';
import { horizontalScale, moderateScale } from '../../../utils/metrics';
import { useLiveTickerBatch } from '../../../hook/useLiveTicker';
import { removeTrailingZeros } from '../../../utils/price';

const CoinList = () => {
  const { theme } = useTheme();
  const coins = useCoinStore(state => state.coinList);
  const selectedCoin = useCoinStore(state => state.selectedCoin);
  const setSelectedCoin = useCoinStore(state => state.setSelectedCoin);

  const { toggleFavorite, togglingCoin } = useFavorite();

  // Tüm coin'lerin symbol'lerini al ve batch olarak fiyatları çek
  const coinSymbols = useMemo(() => coins.map(coin => coin.symbol), [coins]);
  const livePrices = useLiveTickerBatch(coinSymbols);

  const selectedCoinEntry = useMemo(
    () => coins.find(coin => coin.symbol === selectedCoin) ?? null,
    [coins, selectedCoin],
  );
  const isSelectedFavorite = selectedCoinEntry?.isFavorite ?? false;

  const handleToggleFavorite = useCallback(() => {
    if (!selectedCoin) {
      return;
    }
    toggleFavorite(selectedCoin);
  }, [selectedCoin, toggleFavorite]);

  const handleSelect = useCallback(
    (symbol: string) => {
      setSelectedCoin(symbol);
    },
    [setSelectedCoin],
  );

  const renderItem: ListRenderItem<CoinListEntry> = useCallback(
    ({ item }) => {
      // Symbol'ü normalize et (USDT ekle)
      const normalizedSymbol = item.symbol
        ? item.symbol.trim().toUpperCase().endsWith('USDT')
          ? item.symbol.trim().toUpperCase()
          : `${item.symbol.trim().toUpperCase()}USDT`
        : item.symbol;
      const ticker = livePrices[normalizedSymbol];
      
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

  const handleSearchPress = useCallback(() => {
    console.log('Search icon pressed');
  }, []);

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

type CoinItemProps = {
  coin: CoinListEntry;
  isSelected: boolean;
  onPress: () => void;
  livePrice?: {
    price: number;
    priceString: string;
    changePercent: number;
    isFallback: boolean;
  };
};

const CoinItem = memo(({ coin, isSelected, onPress, livePrice }: CoinItemProps) => {
  const { theme } = useTheme();
  const backgroundColor = isSelected
    ? theme.colors.surface
    : theme.colors.background;
  const fontFamily = isSelected ? 'DMSans-Bold' : 'DMSans-Regular';
  
  // Fiyat formatla - Binance'den gelen orijinal string formatını kullan
  const priceDisplay = useMemo(() => {
    if (
      !livePrice ||
      livePrice.isFallback ||
      !livePrice.priceString ||
      livePrice.priceString.trim() === ''
    ) {
      return '-';
    }
    // Binance'den gelen orijinal string formatını kullan, gereksiz sıfırları temizle
    const cleaned = removeTrailingZeros(livePrice.priceString);
    return `$${cleaned}`;
  }, [livePrice]);

  return (
    <Pressable
      style={[
        styles.coinItem,
        {
          backgroundColor,
        },
      ]}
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
      ></View>
      <Text style={styles.coinPricePlaceholder}>{priceDisplay}</Text>
    </Pressable>
  );
});
