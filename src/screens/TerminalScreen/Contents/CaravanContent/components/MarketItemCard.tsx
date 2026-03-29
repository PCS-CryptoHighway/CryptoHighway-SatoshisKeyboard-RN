import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { COLORS } from '../../../../../theme/colors';
import type { ITradePair } from '../../../../../services/marketplace/marketplace.types';

type MarketItemCardProps = {
  pair: ITradePair;
  onPress?: (pair: ITradePair) => void;
};

const MarketItemCard = ({ pair, onPress }: MarketItemCardProps) => {
  const price = pair.lastPrice
    ? `$${parseFloat(pair.lastPrice).toFixed(2)}`
    : '—';

  return (
    <Pressable
      style={styles.card}
      onPress={() => onPress?.(pair)}
    >
      {/* Left: Icon */}
      {pair.baseItemImageUrl ? (
        <Image
          source={{ uri: pair.baseItemImageUrl }}
          style={styles.icon}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.iconFallback} />
      )}

      {/* Center: Name + Description */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {pair.baseItemName} x1
        </Text>
        <Text style={styles.description} numberOfLines={1}>
          {pair.quoteAsset === 'USD'
            ? `${pair.baseItemName} • USD Market`
            : `${pair.baseItemName} • ${pair.quoteItemName ?? ''}`}
        </Text>
      </View>

      {/* Right: Price */}
      <Text style={styles.price}>{price}</Text>
    </Pressable>
  );
};

export default React.memo(MarketItemCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
    marginHorizontal: horizontalScale(16),
    marginBottom: verticalScale(8),
    gap: horizontalScale(12),
  },
  icon: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(8),
  },
  iconFallback: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(8),
    backgroundColor: '#00000033',
  },
  info: {
    flex: 1,
    gap: verticalScale(2),
  },
  name: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: COLORS.white,
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: COLORS.white40,
  },
  price: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.white,
  },
});
