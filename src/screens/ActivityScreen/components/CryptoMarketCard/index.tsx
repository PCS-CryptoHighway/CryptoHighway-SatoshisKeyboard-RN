import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
import { useTranslation } from 'react-i18next';
import { IMAGES } from '../../../../constants/images';
import Spacer from '../../../../components/Spacer';

import { useMarketFeed } from '../../../../hook/market/market.hook';

type CryptoMarketCardProps = {
  onPress: () => void;
};

const CryptoMarketCard = ({ onPress }: CryptoMarketCardProps) => {
  const { t } = useTranslation();
  const { data } = useMarketFeed('positions');
  // data.pages[0] contains the first page with the count.
  const count = data?.pages?.[0]?.count ?? 0;

  return (
    <Pressable style={styles.container} onPress={onPress}>
      <View style={styles.header}>
        <View style={{ maxWidth: horizontalScale(150) }}>
          <Text style={styles.title}>
            {t('activity.cryptoMarketCard.title')}
          </Text>
          <Spacer height={verticalScale(8)} />
          <Text style={styles.description}>
            {t('activity.cryptoMarketCard.description')}
          </Text>
        </View>
        <Image source={IMAGES.cryptoMarketBg} />
      </View>
      <View style={styles.divider} />
      <Text style={styles.openPositionsText}>
        {t('activity.cryptoMarketCard.openPositions') + ' ' + count}
      </Text>
    </Pressable>
  );
};

export default CryptoMarketCard;

const styles = StyleSheet.create({
  container: {
    paddingLeft: horizontalScale(16),
    backgroundColor: '#330909',
    marginHorizontal: horizontalScale(16),
    borderRadius: moderateScale(14),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: moderateScale(17),
    fontFamily: 'Inter-Bold',
    color: COLORS.white,
  },
  description: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: COLORS.white,
  },
  divider: {
    height: horizontalScale(1),
    backgroundColor: COLORS.white20,
  },
  openPositionsText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Bold',
    color: COLORS.white,
    marginVertical: verticalScale(16),
  },
});
