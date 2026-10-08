import { useTranslation } from 'react-i18next';
import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { p1xMetni, seciliParaDili } from '../../../sk/para/sanalDolar';

type OrderSummaryRowProps = {
  symbol: string;
  marginUsd: string;
  leverage: number;
  orderType: 'MARKET' | 'LIMIT';
  limitPrice?: string;
  currentPrice: number;
  estLiqPrice: string;
};

const OrderSummaryRow = ({
  symbol,
  marginUsd,
  leverage,
  orderType,
  limitPrice,
  currentPrice,
  estLiqPrice,
}: OrderSummaryRowProps) => {
  const styles = useStyles();
  const { t } = useTranslation();
  // `marginUsd` P1X defteridir (Server `baseEnergy`; 100 P1X = $1): boyut sanal $ metni,
  // coin adedi gerçek $ teminat (÷100) üzerinden; fiyatlar gerçek $.
  const positionSize = useMemo(() => {
    const margin = parseFloat(marginUsd) || 0;
    return p1xMetni(margin * leverage, seciliParaDili());
  }, [marginUsd, leverage]);

  const baseAsset = /USDT|USDC|BUSD$/i.test(symbol)
    ? symbol.replace(/USDT|USDC|BUSD$/i, '')
    : symbol.toUpperCase();

  const entryPrice = useMemo(() => {
    if (orderType === 'LIMIT' && limitPrice) {
      return parseFloat(limitPrice) > 0 ? parseFloat(limitPrice) : currentPrice;
    }
    return currentPrice;
  }, [orderType, limitPrice, currentPrice]);

  const contractSize = useMemo(() => {
    if (!entryPrice || entryPrice === 0) return '-';
    const marginDolar = (parseFloat(marginUsd) || 0) / 100;
    const size = (marginDolar * leverage) / entryPrice;
    return size.toFixed(4);
  }, [marginUsd, leverage, entryPrice]);

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>{t('createOrder.positionSize')}</Text>
        <Text style={styles.rowValue}>{positionSize}</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={styles.rowLabel}>
          {t('createOrder.assetAmount', { asset: baseAsset })}
        </Text>
        <Text style={styles.rowValue}>
          {contractSize} {baseAsset}
        </Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.row}>
        <Text style={styles.rowLabel}>{t('tradeCards.estLiqPrice')}</Text>
        <Text style={[styles.rowValue, styles.liqValue]}>{estLiqPrice}</Text>
      </View>
    </View>
  );
};

export default React.memo(OrderSummaryRow);

const useStyles = ekranStili(r => ({
  container: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: r('kart', K.black20),
    borderRadius: moderateScale(16),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(6),
  },
  divider: {
    height: 1,
    backgroundColor: r('cizgi', K.white10),
  },
  rowLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('solukIkincil', K.white40),
  },
  rowValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('metin', K.white),
  },
  liqValue: {
    color: r('zarar', K.tradeSell),
  },
}));
