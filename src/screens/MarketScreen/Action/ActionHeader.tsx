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
          {/* 24 sa değişim bilinmiyorsa etiket çizilmez: uydurma %0 yok (A-2). */}
          {Number.isFinite(liveTicker.changePercent) && (
            <PnLTag value={liveTicker.changePercent} />
          )}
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
