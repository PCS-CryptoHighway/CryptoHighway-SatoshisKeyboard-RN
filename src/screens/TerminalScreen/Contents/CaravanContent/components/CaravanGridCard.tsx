import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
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
import { COLORS } from '../../../../../theme/colors';
import type {
  ICaravanItem,
  ICaravanTopUp,
} from '../../../../../services/caravan/caravan.type';

type CaravanGridCardProps = {
  item: ICaravanItem | ICaravanTopUp;
  storeProduct?: Product;
  isIAPReady: boolean;
  isProcessing: boolean;
  onBuy: (sku: string) => void;
  currency: string;
};

const CaravanGridCard = ({
  item,
  storeProduct,
  isIAPReady,
  isProcessing,
  onBuy,
  currency,
}: CaravanGridCardProps) => {
  const { t } = useTranslation();

  const amount = 'amount' in item ? (item as ICaravanTopUp).amount : '1';
  const amountNum = parseFloat(amount);

  const formatAmount = (num: number): string => {
    if (num >= 1_000_000_000) {
      const val = num / 1_000_000_000;
      return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}B`;
    }
    if (num >= 1_000_000) {
      const val = num / 1_000_000;
      return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}M`;
    }
    if (num >= 1_000) {
      const val = num / 1_000;
      return `${val % 1 === 0 ? val.toFixed(0) : val.toFixed(1)}K`;
    }
    return num.toString();
  };

  const formattedAmount = formatAmount(amountNum);

  const backendPrice =
    item.defaultPrice && parseFloat(item.defaultPrice) > 0
      ? `${item.defaultPrice}$`
      : null;
  const price = storeProduct?.displayPrice ?? (isIAPReady ? backendPrice : null);

  const isExpired =
    'endsAt' in item ? new Date(item.endsAt).getTime() < Date.now() : false;

  const handlePress = () => {
    if (!item.googleProductId || isProcessing || isExpired) return;
    onBuy(item.googleProductId);
  };

  return (
    <View style={styles.cardWrapper}>
      <View style={styles.card}>
        {/* Top: Amount + Currency */}
        <Text style={styles.amountText}>
          {formattedAmount} {currency}
        </Text>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Price */}
        <View style={styles.priceRow}>
          {price ? (
            <Text style={styles.priceText}>{price}</Text>
          ) : !isIAPReady ? (
            <ActivityIndicator
              size="small"
              color={COLORS.white40}
              style={styles.priceLoader}
            />
          ) : (
            <Text style={styles.priceFallback}>—</Text>
          )}
        </View>

        {/* Buy Button */}
        <Pressable
          onPress={handlePress}
          disabled={isProcessing || isExpired || !storeProduct}
          style={[
            styles.buyBtn,
            (isExpired || !storeProduct) && styles.buyBtnDisabled,
          ]}
        >
          {isProcessing ? (
            <ActivityIndicator size="small" color={COLORS.white} />
          ) : (
            <Text
              style={[styles.buyLabel, isExpired && styles.buyLabelDisabled]}
            >
              {isExpired ? t('caravan.item.expired') : 'BUY'}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
};

export default React.memo(CaravanGridCard);

const styles = StyleSheet.create({
  cardWrapper: {
    width: moderateScale(80),
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(12),
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(6),
    alignItems: 'center',
    gap: verticalScale(6),
  },
  amountText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: COLORS.white,
    textAlign: 'center',
  },
  divider: {
    width: '80%',
    height: 1,
    backgroundColor: COLORS.white5,
  },
  priceRow: {
    alignItems: 'center',
    minHeight: moderateScale(16),
    justifyContent: 'center',
  },
  priceText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: COLORS.white40,
  },
  priceLoader: {
    height: moderateScale(14),
  },
  priceFallback: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: COLORS.textMutedDark5,
  },
  buyBtn: {
    backgroundColor: '#00000033',
    paddingVertical: verticalScale(4),
    paddingHorizontal: horizontalScale(14),
    borderRadius: moderateScale(6),
    alignItems: 'center',
    minWidth: moderateScale(48),
  },
  buyBtnDisabled: {
    opacity: 0.4,
  },
  buyLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(10),
    color: COLORS.cyan,
  },
  buyLabelDisabled: {
    color: COLORS.textMutedDark5,
  },
});
