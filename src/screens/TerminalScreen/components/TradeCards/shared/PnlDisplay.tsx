import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  moderateScale,
  horizontalScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import {
  BAYAT_GORUNURLUK,
  yasSatiri,
  type Yas,
} from '../../../../../services/market/pnlYasi';

type PnlDisplayProps = {
  pnlUsd: string;
  pnlPercent: string;
  isProfit: boolean;
  /** X165 · KARAR 153 K3: SK_1 satırının yaşı; > 5 sn soluk + «son görülen · N sn». `null`/yok = sayı aynen. */
  yas?: Yas | null;
};

const PnlDisplay = ({ pnlUsd, pnlPercent, isProfit, yas }: PnlDisplayProps) => {
  const r = useRenk();
  const color = isProfit
    ? r('kazanc', K.pnlPositive)
    : r('zarar', K.pnlNegative);
  const bgColor = isProfit
    ? r('kazanc', K.pnlPositiveBg, 0.1)
    : r('zarar', K.pnlNegativeBg, 0.1);

  const satir = yasSatiri(yas ?? null);

  const deger = (
    <View
      style={[styles.container, satir ? styles.bayat : null]}
      testID={satir ? 'pnl-bayat' : undefined}
    >
      <Text style={[styles.usd, { color }]}>{pnlUsd}</Text>
      <View style={[styles.percentBadge, { backgroundColor: bgColor }]}>
        <Text style={[styles.percent, { color }]}>{pnlPercent}</Text>
      </View>
    </View>
  );
  if (!satir) return deger;
  return (
    <View style={styles.sutun}>
      {deger}
      <Text
        style={[styles.yas, { color: r('soluk', K.aFFFFFF_50) }]}
        numberOfLines={1}
        testID="pnl-yas"
      >
        {satir}
      </Text>
    </View>
  );
};

export default React.memo(PnlDisplay);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
  },
  usd: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
  },
  percentBadge: {
    paddingHorizontal: horizontalScale(6),
    paddingVertical: verticalScale(2),
    borderRadius: moderateScale(4),
  },
  percent: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
  },
  bayat: {
    opacity: BAYAT_GORUNURLUK,
  },
  sutun: {
    alignItems: 'flex-end',
  },
  yas: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    marginTop: verticalScale(2),
  },
});
