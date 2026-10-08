import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../utils/metrics';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';
import type { ITradePair } from '../../../../../services/marketplace/marketplace.types';
import { kurEtiketi, sanalKurEtiketi } from '../../../../../sk/para/kurAdi';
import { kotaTutari, yumusakParaMi } from '../../../../../sk/para/yumusakPara';
import { seciliParaDili } from '../../../../../sk/para/sanalDolar';

type MarketItemCardProps = {
  pair: ITradePair;
  onPress?: (pair: ITradePair) => void;
};

const MarketItemCard = ({ pair, onPress }: MarketItemCardProps) => {
  const styles = useStyles();
  // Yumuşak para çifti: son fiyat P1X defteri → sanal $ (÷100); eşya kotası kendi adıyla.
  const price = pair.lastPrice
    ? kotaTutari(pair.lastPrice, pair.quoteAsset, seciliParaDili(), n =>
        `${n.toFixed(2)} ${kurEtiketi(pair.quoteAsset, pair.quoteItemName)}`,
      )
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
          {pair.baseItemName} 1x
        </Text>
        <Text style={styles.description} numberOfLines={1}>
          {yumusakParaMi(pair.quoteAsset)
            ? `${pair.baseItemName} • ${sanalKurEtiketi()} Market`
            : `${pair.baseItemName} • ${kurEtiketi(pair.quoteAsset, pair.quoteItemName ?? '')}`}
        </Text>
      </View>

      {/* Right: Price */}
      <Text style={styles.price}>{price}</Text>
    </Pressable>
  );
};

export default React.memo(MarketItemCard);

const useStyles = ekranStili(r => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: r('kart', K.cardBg),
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
    backgroundColor: r('girdi', K.black20),
  },
  info: {
    flex: 1,
    gap: verticalScale(2),
  },
  name: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: r('metin', K.white),
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: r('solukIkincil', K.white40),
  },
  price: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('metin', K.white),
  },
}));
