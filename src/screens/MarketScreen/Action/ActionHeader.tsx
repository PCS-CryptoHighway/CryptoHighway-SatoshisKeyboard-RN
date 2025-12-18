import { useLiveTicker } from '../../../hook/useLiveTicker';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { View } from 'react-native';
import { Text } from 'react-native';
import PnLTag from '../../../components/PnLTag';
import { ThemedCoinPrice } from '../../../components/ThemedCoinPrice';
import styles from './styles';

export const ActionPanelHeader = React.memo(
  ({ symbol }: { symbol: string }) => {
    const { theme } = useTheme();
    const liveTicker = useLiveTicker(symbol);

    return (
      <View style={styles.headerRow}>
        <View style={styles.coinColumn}>
          <Text style={[styles.coinSymbol, { color: theme.colors.onSurface }]}>
            {symbol ?? '-'}
          </Text>
          <PnLTag
            value={
              Number.isFinite(liveTicker.changePercent)
                ? liveTicker.changePercent
                : 0
            }
          />
        </View>
        <ThemedCoinPrice
          symbol={symbol ?? ''}
          prefix="$"
          fallbackText="-"
          style={styles.priceText}
        />
      </View>
    );
  },
);
