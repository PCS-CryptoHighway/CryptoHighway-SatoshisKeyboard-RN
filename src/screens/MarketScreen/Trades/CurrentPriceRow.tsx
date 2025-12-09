import React, { memo } from 'react';
import { View, Text, TextStyle } from 'react-native';
import { baseTradeCardStyles } from './BaseTradeCard'; // Mevcut stillerin
import { useLiveTicker } from '../../../hook/useLiveTicker';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';

type CurrentPriceRowProps = {
  label: string;
  symbol: string;
  initialPrice: string;
};

export const CurrentPriceRow = memo(
  ({ label, symbol, initialPrice }: CurrentPriceRowProps) => {
    const { formattedPrice, isFallback } = useLiveTicker(symbol);
    const { theme } = useTheme();

    const displayPrice =
      isFallback && initialPrice ? initialPrice : formattedPrice;

    const statusStyle: TextStyle = isFallback
      ? { opacity: 0.6 }
      : { opacity: 1 };

    return (
      <View style={baseTradeCardStyles.row}>
        <Text
          style={[
            baseTradeCardStyles.label,
            { color: theme.colors.onBackground },
          ]}
        >
          {label}
        </Text>
        <Text
          style={[
            baseTradeCardStyles.value,
            statusStyle,
            { color: theme.colors.onBackground },
          ]}
        >
          {displayPrice}
        </Text>
      </View>
    );
  },
);
