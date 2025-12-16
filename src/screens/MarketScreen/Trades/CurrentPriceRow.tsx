import React, { memo } from 'react';
import { View, Text } from 'react-native';
import { baseTradeCardStyles } from './BaseTradeCard';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ThemedCoinPriceSimple } from '../../../components/ThemedCoinPrice';

type CurrentPriceRowProps = {
  label: string;
  symbol: string;
  initialPrice?: string;
};

export const CurrentPriceRow = memo(
  ({ label, symbol, initialPrice }: CurrentPriceRowProps) => {
    const { theme } = useTheme();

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
        <ThemedCoinPriceSimple
          symbol={symbol}
          prefix="$"
          fallbackText={initialPrice ? `$${initialPrice}` : '-'}
          style={baseTradeCardStyles.value}
        />
      </View>
    );
  },
);
