import React from 'react';
import { View, Text, Image, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { Icon } from '../../../../components/Icon';
import { useTranslation } from 'react-i18next';

type SwapProps = {
  from: string;
  to: string;
  fromImage: string;
  toImage: string;
  amountText: string;
  valueText: string;
  time: string;
  tradePair: string;
  lastPrice: string;
  onPress?: () => void;
};

const Swap = ({
  from,
  to,
  fromImage,
  toImage,
  amountText,
  valueText,
  time,
  tradePair,
  lastPrice,
  onPress,
}: SwapProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  return (
    <Pressable style={styles.container} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.swap}>
          <Icon name="flash" size={12} color={r('metin', K.white)} />
          <Text style={styles.swapText}>
            {t('lastTransaction.filter.swap')}
          </Text>
        </View>
        <Text style={styles.time}>{time}</Text>
      </View>
      <View style={styles.assetContainer}>
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: fromImage }}
            style={[styles.assetImage, { left: -4, top: -4, zIndex: 0 }]}
          />
          <View
            style={{
              backgroundColor: r('zemin', K.surface2Active),
              right: 0,
              bottom: 0,
              zIndex: 1,
              position: 'absolute',
              borderRadius: 100,
            }}
          >
            <View style={styles.toImageWrapper}>
              <Image source={{ uri: toImage }} style={styles.assetImage} />
            </View>
          </View>
        </View>
        <View style={styles.swapContainer}>
          <View style={styles.assetNameContainer}>
            <Text style={styles.assetName}>{from}</Text>
            <Icon name="arrow-right" size={12} color={r('metin', K.white)} />
            <Text style={styles.assetName}>{to}</Text>
          </View>
          <View>
            <Text style={styles.mutedText}>
              {tradePair + ` \u00B7 ` + lastPrice}
            </Text>
          </View>
        </View>
        <View style={styles.amountContainer}>
          <Text style={styles.amountText}>{amountText}</Text>
          <Text style={styles.mutedText}>{valueText}</Text>
        </View>
      </View>
    </Pressable>
  );
};

export default Swap;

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
  swap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: horizontalScale(8),
    gap: horizontalScale(4),
    borderRadius: horizontalScale(8),
    backgroundColor: r('girdi', K.white5),
  },
  swapText: {
    color: r('metin', K.white),
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
  time: {
    color: r('solukIkincil', K.white40),
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
  },
  assetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: horizontalScale(8),
  },
  imageWrapper: {
    height: horizontalScale(40),
    width: horizontalScale(40),
  },
  assetImage: {
    height: horizontalScale(28),
    width: horizontalScale(28),
    position: 'absolute',
    borderRadius: horizontalScale(16),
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
    flex: 1,
    gap: horizontalScale(4),
  },
  assetName: {
    color: r('metin', K.white),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  mutedText: {
    color: r('solukIkincil', K.white40),
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Regular',
  },
  amountContainer: {
    gap: horizontalScale(4),
  },
  amountText: {
    color: r('kazanc', K.success),
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Medium',
  },
  assetNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
}));
