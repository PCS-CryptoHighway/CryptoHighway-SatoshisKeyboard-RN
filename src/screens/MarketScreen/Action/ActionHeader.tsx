import { useLiveTicker } from '../../../hook/useLiveTicker';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { View } from 'react-native';
import { Text } from '../../../sk/harf/Metin';
import PnLTag from '../../../components/PnLTag';
import { ThemedCoinPrice } from '../../../components/ThemedCoinPrice';
import useStyles from './styles';

export const ActionPanelHeader = React.memo(
  ({ symbol }: { symbol: string }) => {
    const r = useRenk();
    const styles = useStyles();
    const liveTicker = useLiveTicker(symbol);

    return (
      <View style={styles.headerRow}>
        <View style={styles.coinColumn}>
          <Text style={[styles.coinSymbol, { color: r('metin', K.white) }]}>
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
