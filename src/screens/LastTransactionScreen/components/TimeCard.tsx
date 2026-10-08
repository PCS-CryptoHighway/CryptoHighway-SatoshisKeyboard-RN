import React from 'react';
import { View, Text, Image } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { Icon } from '../../../components/Icon';
import { IMarketOrder } from '../../../services/marketplace/marketplace.types';
import { useTranslation } from 'react-i18next';
import { yuzdeSabit } from '../../../sk/sayi/sayi';
import { yumusakParaMi } from '../../../sk/para/yumusakPara';
import { p1xMetni, seciliParaDili } from '../../../sk/para/sanalDolar';

type TimeCardProps = {
  order: IMarketOrder;
  time: string;
  pairLabel: string;
  from: string;
  to: string;
  fromImage?: string | null;
  toImage?: string | null;
  quoteLabel?: string;
};

const TimeCard = ({
  order,
  time,
  pairLabel,
  from,
  to,
  fromImage,
  toImage,
  quoteLabel,
}: TimeCardProps) => {
  const { t, i18n } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const isTurkish = i18n.language?.toLowerCase().startsWith('tr');

  const totalQty = Math.max(order.quantity || 0, 1);
  const progress = Math.min(
    100,
    Math.max(0, ((order.filledQuantity || 0) / totalQty) * 100),
  );

  const sideColor =
    order.side === 'BUY' ? r('kazanc', K.success) : r('zarar', K.error);
  const statusColor =
    order.status === 'FILLED'
      ? r('kazanc', K.success)
      : order.status === 'OPEN' || order.status === 'PARTIAL'
      ? r('vurgu', K.cyan)
      : r('soluk', K.white60);

  const formatPrice = (raw: string) => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return raw;
    const formatted = num.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const normalizedQuote = (quoteLabel ?? '').toUpperCase();

    // Yumuşak para çifti: emir fiyatı P1X defteri → sanal $ (÷100, seçili dil).
    if (yumusakParaMi(quoteLabel)) return p1xMetni(raw, seciliParaDili());
    if (normalizedQuote) {
      return `${formatted} ${normalizedQuote}`;
    }
    return formatted;
  };

  const priceText = order.price ? formatPrice(order.price) : '-';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.badge}>
          <Icon name="notification" size={12} color={r('metin', K.white)} />
          <Text style={styles.badgeText}>{t('lastTransaction.filter.time')}</Text>
        </View>
        <Text style={styles.time}>{time}</Text>
      </View>

      <View style={styles.topRow}>
        <View style={styles.assetContainer}>
          <View style={styles.imageWrapper}>
            <View style={styles.assetImageOuter}>
              {fromImage ? (
                <Image source={{ uri: fromImage }} style={styles.assetImage} />
              ) : (
                <View
                  style={[styles.assetImage, styles.assetImagePlaceholder]}
                />
              )}
            </View>
            <View style={styles.toImageWrapperOuter}>
              <View style={styles.toImageWrapper}>
                {toImage ? (
                  <Image source={{ uri: toImage }} style={styles.assetImage} />
                ) : (
                  <View
                    style={[styles.assetImage, styles.assetImagePlaceholder]}
                  />
                )}
              </View>
            </View>
          </View>
          <View style={styles.swapContainer}>
            <View style={styles.assetNameContainer}>
              <Text style={styles.assetName}>{from}</Text>
              <Icon name="arrow-right" size={12} color={r('metin', K.white)} />
              <Text style={styles.assetName}>{to}</Text>
            </View>
            <Text style={styles.mutedText}>{pairLabel}</Text>
          </View>
        </View>
        <View style={styles.directionWrap}>
          <Text style={[styles.direction, { color: sideColor }]}>
            {order.side}
          </Text>
          <Text style={styles.mutedText}>
            {order.side === 'BUY'
              ? t('lastTransaction.meaning.buy')
              : t('lastTransaction.meaning.sell')}
          </Text>
        </View>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>{t('lastTransaction.timeCard.status')}</Text>
          <Text style={[styles.value, { color: statusColor }]}>
            {order.status}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>{t('lastTransaction.timeCard.price')}</Text>
          <Text style={styles.value}>{priceText}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>
            {t('lastTransaction.timeCard.progress')}
          </Text>
          <Text style={styles.value}>
            {order.filledQuantity}/{order.quantity} ({yuzdeSabit(progress, isTurkish ? 'tr' : 'en', 0)})
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.label}>
            {t('lastTransaction.timeCard.remaining')}
          </Text>
          <Text style={styles.value}>{order.remainingQty}</Text>
        </View>
      </View>
    </View>
  );
};

export default TimeCard;

const useStyles = ekranStili(r => ({
  container: {
    padding: horizontalScale(8),
    backgroundColor: r('kart', K.white5),
    borderRadius: horizontalScale(12),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: horizontalScale(8),
    marginHorizontal: -horizontalScale(8),
    paddingHorizontal: horizontalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: r('cizgi', K.white5),
    marginBottom: verticalScale(12),
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: horizontalScale(8),
    gap: horizontalScale(4),
    borderRadius: horizontalScale(8),
    backgroundColor: r('girdi', K.white5),
  },
  badgeText: {
    color: r('metin', K.white),
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
  time: {
    color: r('solukIkincil', K.white40),
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(10),
    gap: horizontalScale(8),
  },
  assetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    flex: 1,
  },
  imageWrapper: {
    height: horizontalScale(40),
    width: horizontalScale(40),
  },
  assetImageOuter: {
    position: 'absolute',
    left: -4,
    top: -4,
    zIndex: 0,
  },
  toImageWrapperOuter: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    zIndex: 1,
    borderRadius: 100,
    backgroundColor: r('zemin', K.surface2Active),
  },
  assetImage: {
    height: horizontalScale(28),
    width: horizontalScale(28),
    borderRadius: horizontalScale(16),
  },
  assetImagePlaceholder: {
    backgroundColor: r('girdi', K.white10),
  },
  toImageWrapper: {
    height: horizontalScale(36),
    width: horizontalScale(36),
    borderRadius: 100,
    backgroundColor: r('girdi', K.white5),
    justifyContent: 'center',
    alignItems: 'center',
  },
  swapContainer: {
    gap: horizontalScale(4),
  },
  assetNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  assetName: {
    color: r('metin', K.white),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  pairText: {
    color: r('metin', K.white),
    fontSize: moderateScale(14),
    fontFamily: 'Inter-SemiBold',
  },
  directionWrap: {
    alignItems: 'flex-end',
  },
  direction: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-SemiBold',
  },
  mutedText: {
    color: r('solukIkincil', K.white40),
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Regular',
  },
  details: {
    gap: verticalScale(8),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(2),
  },
  label: {
    color: r('soluk', K.white60),
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
  },
  value: {
    color: r('metin', K.white),
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
  },
  description: {
    color: r('solukIkincil', K.white40),
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Regular',
    marginBottom: verticalScale(4),
  },
  progressTrack: {
    height: verticalScale(6),
    borderRadius: verticalScale(999),
    backgroundColor: r('girdi', K.white10),
    overflow: 'hidden',
    marginVertical: verticalScale(8),
  },
  progressFill: {
    height: '100%',
    backgroundColor: r('vurgu', K.cyan),
  },
}));
