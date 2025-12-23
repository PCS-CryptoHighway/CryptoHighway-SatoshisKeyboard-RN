import React, { useCallback, memo, useState } from 'react';
import { View, Text, Pressable, FlatList, ListRenderItem } from 'react-native';
import styles from './styles';
import { CoinListEntry, useCoinStore } from '../../../store/coinStore';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import StarIcon from '../../../assets/icons/star.svg';
import StarIconFill from '../../../assets/icons/star-fill.svg';
import SearchIcon from '../../../assets/icons/search.svg';
import { moderateScale } from '../../../utils/metrics';
import { ThemedCoinPriceSimple } from '../../../components/ThemedCoinPrice';
import { CoinListBody } from '../CoinSheet/CoinListBody';
import { SheetAPI } from '../../../store/sheetStore';

const CoinList = () => {
  const { theme } = useTheme();
  const coins = useCoinStore(state => state.coinList);
  const selectedCoin = useCoinStore(state => state.selectedCoin);
  const setSelectedCoin = useCoinStore(state => state.setSelectedCoin);

  const [isListVisible, setIsListVisible] = useState(true);

  const handleToggleVisibility = useCallback(() => {
    setIsListVisible(prev => !prev);
  }, []);

  const handleSelect = useCallback(
    (symbol: string) => {
      setSelectedCoin(symbol);
    },
    [setSelectedCoin],
  );

  const handleSearchPress = useCallback(() => {
    SheetAPI.open(
      'custom',
      {
        render: id => <CoinListBody id={id} />,
      },
      {
        allowBackdropClose: true,
        snapPoints: ['65%', '95%'],
        initialSnapIndex: 0,
        wrapWithBase: false,
        enableDynamicSizing: false,
      },
    );
  }, []);

  const renderItem: ListRenderItem<CoinListEntry> = useCallback(
    ({ item }) => {
      return (
        <CoinItem
          coin={item}
          isSelected={item.symbol === selectedCoin}
          onPress={() => handleSelect(item.symbol)}
        />
      );
    },
    [handleSelect, selectedCoin],
  );

  return (
    <View style={styles.coinListContainer}>
      <View style={styles.coinListHeader}>
        <Pressable
          style={[
            styles.favoriteStandaloneButton,
            {
              borderColor: isListVisible
                ? theme.colors.secondary
                : theme.colors.text.muted2,
            },
          ]}
          onPress={handleToggleVisibility}
        >
          {isListVisible ? (
            <StarIconFill color={theme.colors.secondary} />
          ) : (
            <StarIcon color={theme.colors.text.muted} />
          )}
        </Pressable>
      </View>

      <View
        style={{ flex: 1, opacity: isListVisible ? 1 : 0 }}
        pointerEvents={isListVisible ? 'auto' : 'none'}
      >
        <FlatList
          horizontal
          data={coins}
          keyExtractor={item => item.symbol}
          renderItem={renderItem}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.coinList}
        />
      </View>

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
};

const CoinItem = memo(({ coin, isSelected, onPress }: CoinItemProps) => {
  const { theme } = useTheme();

  const backgroundColor = isSelected
    ? theme.colors.surface
    : theme.colors.background;
  const fontFamily = isSelected ? 'DMSans-Bold' : 'DMSans-Regular';

  return (
    <Pressable style={[styles.coinItem, { backgroundColor }]} onPress={onPress}>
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
      <ThemedCoinPriceSimple
        symbol={coin.symbol}
        prefix="$"
        fallbackText="-"
        style={styles.coinPricePlaceholder}
      />
    </Pressable>
  );
});
