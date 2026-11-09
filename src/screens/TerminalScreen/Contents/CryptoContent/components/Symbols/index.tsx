import React, { useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import { horizontalScale, moderateScale, dokunmaPayi } from '../../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import CoinIcon from '../../../../../../components/CoinIcon';

const SYMBOLS = ['SOL', 'ETH', 'BTC'];

type SymbolItemProps = {
  symbol: string;
  focused: boolean;
  onPress: (symbol: string) => void;
};

const SymbolItem = ({ symbol, focused, onPress }: SymbolItemProps) => {
  const r = useRenk();
  const styles = useStyles();
  return (
    <Pressable
      hitSlop={dokunmaPayi(moderateScale(32))}
      onPress={() => onPress(symbol)}
      style={[
        styles.itemContainer,
        focused && styles.itemContainerActive,
      ]}
    >
      <CoinIcon symbol={symbol} size={18} />
      <Text
        style={[
          styles.symbolText,
          {
            color: focused
              ? r('vurgu', K.cyan)
              : r('solukIkincil', K.textMutedDark5),
          },
        ]}
      >
        {symbol}
      </Text>
    </Pressable>
  );
};

const Symbols = ({ onSymbolPress }: { onSymbolPress?: (symbol: string) => void }) => {
  const styles = useStyles();
  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const setSelectedSymbol = useCryptoContentStore(
    state => state.setSelectedSymbol,
  );

  const handlePress = useCallback(
    (symbol: string) => {
      setSelectedSymbol(symbol);
      onSymbolPress?.(symbol);
    },
    [setSelectedSymbol, onSymbolPress],
  );

  return (
    <View style={styles.balloon}>
      <View style={styles.container}>
        {SYMBOLS.map(symbol => (
          <SymbolItem
            key={symbol}
            symbol={symbol}
            focused={selectedSymbol === symbol}
            onPress={handlePress}
          />
        ))}
      </View>
    </View>
  );
};

export default Symbols;

const useStyles = ekranStili(r => ({
  balloon: {
    backgroundColor: r('girdi', K.black20),
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
    marginHorizontal: horizontalScale(16),
  },
  container: {
    flexDirection: 'row',
    gap: moderateScale(4),
  },
  itemContainer: {
    flex: 1,
    height: moderateScale(32),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: moderateScale(8),
    gap: 6,
  },
  itemContainerActive: {
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
  symbolText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
}));
