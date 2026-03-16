import React, { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useCryptoContentStore } from '../../stores/cryptoContent.store';
import { moderateScale } from '../../../../../../utils/metrics';
import { COLORS } from '../../../../../../theme/colors';

const SYMBOLS = ['SOL', 'ETH', 'BTC'];

type SymbolItemProps = {
  symbol: string;
  focused: boolean;
  onPress: (symbol: string) => void;
};

const SymbolItem = ({ symbol, focused, onPress }: SymbolItemProps) => {
  return (
    <Pressable
      onPress={() => onPress(symbol)}
      style={[
        styles.itemContainer,
        {
          backgroundColor: focused ? COLORS.cyan10 : COLORS.white5,
          borderWidth: focused ? 1 : 0,
          borderColor: focused ? COLORS.cyan20 : 'transparent',
        },
      ]}
    >
      <View style={[styles.iconPlaceholder, { backgroundColor: COLORS.textMutedDark5 }]} />
      <Text
        style={[
          styles.symbolText,
          { color: focused ? COLORS.cyan : COLORS.textMutedDark5 },
        ]}
      >
        {symbol}
      </Text>
    </Pressable>
  );
};

const Symbols = () => {
  const selectedSymbol = useCryptoContentStore(state => state.selectedSymbol);
  const setSelectedSymbol = useCryptoContentStore(state => state.setSelectedSymbol);

  const handlePress = useCallback(
    (symbol: string) => {
      setSelectedSymbol(symbol);
    },
    [setSelectedSymbol]
  );

  return (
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
  );
};

export default Symbols;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
  },
  itemContainer: {
    flex: 1,
    height: moderateScale(32),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: moderateScale(12),
    borderRadius: moderateScale(16),
    gap: 8,
  },
  iconPlaceholder: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10),
  },
  symbolText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
});
