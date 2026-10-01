import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import type { Product } from 'react-native-iap';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import type { ICaravanTopUp } from '../../../../../services/caravan/caravan.type';
import { Icon } from '../../../../../components/Icon';

type TopUpCardProps = {
  topUp: ICaravanTopUp;
  storeProduct?: Product;
  isIAPReady: boolean;
  isProcessing: boolean;
  onBuy: (sku: string) => void;
};

const GOLD_PRESETS: Record<string, string> = {
  '100': '🏅',
  '500': '🥇',
  '1000': '💎',
  '2500': '👑',
  '5000': '🚀',
};

const TopUpCard = ({
  topUp,
  storeProduct,
  isIAPReady,
  isProcessing,
  onBuy,
}: TopUpCardProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const isGold = topUp.currency === 'GOLD';

  const accentColor = isGold
    ? r('amber', K.secondary)
    : r('vurgu', K.cyan);
  const bgColor = isGold
    ? r('amber', K.secondary + '15', 0.08)
    : r('vurgu', K.cyan + '10', 0.06);
  const buyBg = isGold
    ? r('amber', K.secondary + '20', 0.12)
    : r('vurgu', K.cyan + '20', 0.12);

  const backendPrice =
    topUp.defaultPrice && parseFloat(topUp.defaultPrice) > 0
      ? `${topUp.defaultPrice} ${topUp.defaultPriceCurrency}`
      : null;
  // IAP store price → backend non-zero price → null
  // Spinner shown only while IAP is still initializing; "—" shown when ready but no price found
  const price = storeProduct?.displayPrice ?? (isIAPReady ? backendPrice : null);

  const amountNum = parseFloat(topUp.amount);
  const formattedAmount =
    amountNum >= 1000
      ? `${(amountNum / 1000).toFixed(amountNum % 1000 === 0 ? 0 : 1)}K`
      : topUp.amount;

  const emoji = isGold ? GOLD_PRESETS[topUp.amount] ?? '🏅' : '💵';

  const handlePress = () => {
    if (!topUp.googleProductId || isProcessing) return;
    onBuy(topUp.googleProductId);
  };

  return (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <View style={styles.topRow}>
        <Text style={styles.emoji}>{emoji}</Text>
        <View style={styles.info}>
          <Text style={[styles.amount, { color: accentColor }]}>
            {formattedAmount}
          </Text>
          <Text style={[styles.currency, { color: accentColor }]}>
            {topUp.currency}
          </Text>
        </View>
        <View style={styles.rightSection}>
          {price ? (
            <Text style={styles.price}>{price}</Text>
          ) : !isIAPReady ? (
            <ActivityIndicator size="small" color={accentColor} style={styles.priceLoader} />
          ) : (
            <Text style={styles.priceFallback}>—</Text>
          )}
          <Pressable
            onPress={handlePress}
            disabled={isProcessing || !storeProduct}
            style={[
              styles.buyBtn,
              { backgroundColor: buyBg },
              !storeProduct && styles.buyBtnDisabled,
            ]}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={accentColor} />
            ) : (
              <View style={styles.btnContent}>
                <Icon name="wallet-bold" size={13} color={accentColor} />
                <Text style={[styles.buyLabel, { color: accentColor }]}>
                  {t('caravan.topup.buy')}
                </Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default React.memo(TopUpCard);

const useStyles = ekranStili(r => ({
  card: {
    borderRadius: moderateScale(16),
    padding: moderateScale(14),
    marginBottom: verticalScale(10),
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  emoji: {
    fontSize: moderateScale(32),
  },
  info: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: horizontalScale(5),
  },
  amount: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
  },
  currency: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: verticalScale(6),
  },
  price: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('soluk', K.white60),
  },
  priceLoader: {
    height: moderateScale(14),
  },
  priceFallback: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.textMutedDark5),
  },
  buyBtn: {
    paddingVertical: verticalScale(7),
    paddingHorizontal: horizontalScale(14),
    borderRadius: moderateScale(8),
    minWidth: moderateScale(72),
    alignItems: 'center',
  },
  buyBtnDisabled: {
    opacity: 0.4,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(5),
  },
  buyLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
  },
}));
