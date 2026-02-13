import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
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
}: SwapProps) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.swap}>
          <Icon name="flash" size={12} color={COLORS.white} />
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
            style={[styles.assetImage, { left: 0, top: 0, zIndex: 0 }]}
          />
          <Image
            source={{ uri: toImage }}
            style={[styles.assetImage, { right: 0, bottom: 0, zIndex: 1 }]}
          />
        </View>
        <View style={styles.swapContainer}>
          <View style={styles.assetNameContainer}>
            <Text style={styles.assetName}>{from}</Text>
            <Icon name="arrow-right" size={12} color={COLORS.white} />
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
    </View>
  );
};

export default Swap;

const styles = StyleSheet.create({
  container: {
    padding: horizontalScale(8),
    backgroundColor: COLORS.white5,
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
    borderBottomColor: COLORS.white5,
    marginBottom: verticalScale(12),
  },
  swap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: horizontalScale(8),
    gap: horizontalScale(4),
    borderRadius: horizontalScale(8),
    backgroundColor: COLORS.white5,
  },
  swapText: {
    color: COLORS.white,
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
  time: {
    color: COLORS.white40,
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
  },
  assetContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  imageWrapper: {
    height: horizontalScale(40),
    width: horizontalScale(40),
  },
  assetImage: {
    height: horizontalScale(32),
    width: horizontalScale(32),
    position: 'absolute',
  },
  swapContainer: {
    flex: 1,
    gap: horizontalScale(4),
  },
  assetName: {
    color: COLORS.white,
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  mutedText: {
    color: COLORS.white40,
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Regular',
  },
  amountContainer: {
    gap: horizontalScale(4),
  },
  amountText: {
    color: COLORS.success,
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Medium',
  },
  assetNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
});
