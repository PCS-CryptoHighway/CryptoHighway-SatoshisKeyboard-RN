import React from 'react';
import { useTranslation } from 'react-i18next';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { ITradePair } from '../../../services/marketplace/marketplace.types';
import { Icon } from '../../../components/Icon';
import { sanalKurEtiketi } from '../../../sk/para/kurAdi';

interface PairHeaderProps {
  pair: ITradePair | null;
  onPress: () => void;
}

const PairHeader: React.FC<PairHeaderProps> = ({ pair, onPress }) => {
  const { t } = useTranslation();
  const r = useRenk();

  return (
    <Pressable
      style={[styles.container, { backgroundColor: r('kart', K.surfaceDark) }]}
      onPress={onPress}
    >
      <View style={styles.pairInfo}>
        {pair?.baseItemImageUrl ? (
          <Image
            source={{ uri: pair.baseItemImageUrl }}
            style={styles.pairIcon}
            resizeMode="contain"
          />
        ) : (
          <View
            style={[
              styles.pairIconPlaceholder,
              { backgroundColor: r('girdi', K.surfaceDark4) },
            ]}
          >
            <Text
              style={[styles.pairIconText, { color: r('metinYumusak', K.textMutedDark) }]}
            >
              ?
            </Text>
          </View>
        )}

        <View style={styles.pairDetails}>
          <Text style={[styles.pairName, { color: r('metin', K.white2) }]}>
            {pair ? `${pair.baseItemName}` : t('terminalPro.selectPair')}
          </Text>
          <Text style={[styles.pairQuote, { color: r('metinYumusak', K.textMutedDark) }]}>
            {pair
              ? pair.quoteAsset === 'USD'
                ? `/ ${sanalKurEtiketi()}`
                : `/ ${pair.quoteItemName}`
              : t('terminalPro.tapToChoose')}
          </Text>
        </View>
      </View>

      <Icon name="down" size={20} color={r('metinYumusak', K.textMutedDark)} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(16),
    paddingVertical: verticalScale(12),
    marginHorizontal: moderateScale(16),
    marginTop: verticalScale(8),
    borderRadius: moderateScale(12),
  },
  pairInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pairIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
  },
  pairIconPlaceholder: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  pairIconText: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
  },
  pairDetails: {
    marginLeft: moderateScale(12),
  },
  pairName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
  },
  pairQuote: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    marginTop: verticalScale(2),
  },
});

export default PairHeader;
