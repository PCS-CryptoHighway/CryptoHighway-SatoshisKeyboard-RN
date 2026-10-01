import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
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
import type { ICaravanItem } from '../../../../../services/caravan/caravan.type';
import { Icon } from '../../../../../components/Icon';

type CaravanItemCardProps = {
  item: ICaravanItem;
  storeProduct?: Product;
  isIAPReady: boolean;
  isProcessing: boolean;
  onBuy: (sku: string) => void;
};

const formatTimeLeft = (endsAt: string): string => {
  const end = new Date(endsAt).getTime();
  const now = Date.now();
  const diff = end - now;
  if (diff <= 0) return '—';
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days}d ${hours}h`;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${mins}m`;
};

const CaravanItemCard = ({
  item,
  storeProduct,
  isIAPReady,
  isProcessing,
  onBuy,
}: CaravanItemCardProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();

  const backendPrice =
    item.defaultPrice && parseFloat(item.defaultPrice) > 0
      ? `${item.defaultPrice} ${item.defaultPriceCurrency}`
      : null;
  const price = storeProduct?.displayPrice ?? (isIAPReady ? backendPrice : null);

  const timeLeft = useMemo(() => formatTimeLeft(item.endsAt), [item.endsAt]);
  const isExpired = new Date(item.endsAt).getTime() < Date.now();

  const handlePress = () => {
    if (!item.googleProductId || isProcessing || isExpired) return;
    onBuy(item.googleProductId);
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Icon name="box" size={28} color={r('solukIkincil', K.white40)} />
          </View>
        )}

        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.timerRow}>
            <Icon
              name="clock-clockwise"
              size={12}
              color={r('solukIkincil', K.textMutedDark5)}
            />
            <Text style={styles.timer}>
              {isExpired
                ? t('caravan.item.expired')
                : `${t('caravan.item.endsIn')} ${timeLeft}`}
            </Text>
          </View>
        </View>

        <View style={styles.rightSection}>
          {price ? (
            <Text style={styles.price}>{price}</Text>
          ) : !isIAPReady ? (
            <ActivityIndicator
              size="small"
              color={r('amber', K.secondary)}
              style={styles.priceLoader}
            />
          ) : (
            <Text style={styles.priceFallback}>—</Text>
          )}
          <Pressable
            onPress={handlePress}
            disabled={isProcessing || isExpired || !storeProduct}
            style={[
              styles.buyBtn,
              (isExpired || !storeProduct) && styles.buyBtnDisabled,
            ]}
          >
            {isProcessing ? (
              <ActivityIndicator size="small" color={r('amber', K.secondary)} />
            ) : (
              <Text
                style={[styles.buyLabel, isExpired && styles.buyLabelDisabled]}
              >
                {isExpired ? t('caravan.item.expired') : t('caravan.item.buy')}
              </Text>
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default React.memo(CaravanItemCard);

const useStyles = ekranStili(r => ({
  card: {
    backgroundColor: r('kart', K.white5),
    borderRadius: moderateScale(16),
    padding: moderateScale(12),
    marginBottom: verticalScale(10),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  image: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(12),
  },
  imagePlaceholder: {
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(12),
    backgroundColor: r('girdi', K.white10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    gap: verticalScale(4),
  },
  name: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: r('metin', K.white),
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  timer: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.textMutedDark5),
  },
  rightSection: {
    alignItems: 'flex-end',
    gap: verticalScale(6),
  },
  price: {
    fontFamily: 'Inter-Medium',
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
    backgroundColor: r('amber', K.secondary + '1A', 0.1),
    paddingVertical: verticalScale(6),
    paddingHorizontal: horizontalScale(14),
    borderRadius: moderateScale(8),
    minWidth: moderateScale(64),
    alignItems: 'center',
  },
  buyBtnDisabled: {
    opacity: 0.4,
  },
  buyLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(12),
    color: r('amber', K.secondary),
  },
  buyLabelDisabled: {
    color: r('solukIkincil', K.textMutedDark5),
  },
}));
