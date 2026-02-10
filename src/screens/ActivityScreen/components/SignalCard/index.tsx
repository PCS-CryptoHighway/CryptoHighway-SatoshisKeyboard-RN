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

import { useSignalPositions } from '../../../../hook/signal.hook';

type SignalCardProps = {
  onPress: () => void;
};

const SignalCard = ({ onPress }: SignalCardProps) => {
  const { t } = useTranslation();
  const { data } = useSignalPositions();
  const count = data?.count ?? 0;

  return (
    <Pressable style={styles.container} onPress={onPress}>
      <View style={styles.header}>
        <View style={{ maxWidth: horizontalScale(150) }}>
          <Text style={styles.title}>{t('activity.signalCard.title')}</Text>
          <Spacer height={verticalScale(8)} />
          <Text style={styles.description}>
            {t('activity.signalCard.description')}
          </Text>
        </View>
        <Image source={IMAGES.signalBg} />
      </View>
      <View style={styles.divider} />
      <Text style={styles.openSignalText}>
        {t('activity.signalCard.openSignal') + ' ' + count}
      </Text>
    </Pressable>
  );
};

export default SignalCard;

const styles = StyleSheet.create({
  container: {
    paddingLeft: horizontalScale(16),
    backgroundColor: COLORS.cyanDark,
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
  openSignalText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Bold',
    color: COLORS.white,
    marginVertical: verticalScale(16),
  },
});
