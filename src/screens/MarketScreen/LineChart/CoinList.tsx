import React, { useCallback, memo, useState } from 'react';
import { View, Text, Pressable, FlatList, ListRenderItem } from 'react-native';
import useStyles from './styles';
import { CoinListEntry, useCoinStore } from '../../../store/coinStore';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import StarIcon from '../../../assets/icons/star.svg';
import StarIconFill from '../../../assets/icons/star-fill.svg';
import SearchIcon from '../../../assets/icons/search.svg';
import { moderateScale } from '../../../utils/metrics';
import { ThemedCoinPriceSimple } from '../../../components/ThemedCoinPrice';
import { CoinListBody } from '../CoinSheet/CoinListBody';
import { SheetAPI } from '../../../store/sheetStore';

const CoinList = () => {
  const r = useRenk();
  const styles = useStyles();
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
      <Pressable
        style={[
          styles.favoriteStandaloneButton,
          {
            borderColor: isListVisible
              ? r('amber', K.secondary)
              : r('soluk', K.textMutedDark2),
          },
        ]}
        onPress={handleToggleVisibility}
      >
        {isListVisible ? (
          <StarIconFill color={r('amber', K.secondary)} />
        ) : (
          <StarIcon color={r('soluk', K.textMutedDark)} />
        )}
      </Pressable>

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
          fill={r('metin', K.white2)}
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
  const r = useRenk();
  const styles = useStyles();

  const backgroundColor = isSelected
    ? r('girdi', K.surfaceDark)
    : r('zemin', K.black2);
  const fontFamily = isSelected ? 'Inter-Bold' : 'Inter-Regular';

  return (
    <Pressable style={[styles.coinItem, { backgroundColor }]} onPress={onPress}>
      <View style={styles.coinItemHeader}>
        <Text style={[styles.coinSymbol, { fontFamily }]}>{coin.symbol}</Text>
      </View>
      <View
        style={{
          borderBottomWidth: isSelected ? 1 : 0,
          borderBottomColor: r('vurgu', K.secondary),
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
