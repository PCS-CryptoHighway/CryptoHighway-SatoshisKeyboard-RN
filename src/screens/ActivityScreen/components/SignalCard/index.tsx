import { View, Text, Image, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { ekranStili, useSkIcinde } from '../../../../sk/ekran/tema';
import { SkModulKarti } from '../../../../sk/ekran/ekranlar/SkActivityKartlari';
import { K } from '../../../../sk/ekran/klasik';
import { useTranslation } from 'react-i18next';
import { IMAGES } from '../../../../constants/images';
import Spacer from '../../../../components/Spacer';

import { useSignalPositions } from '../../../../hook/signal.hook';

type SignalCardProps = {
  onPress: () => void;
};

const SignalCard = ({ onPress }: SignalCardProps) => {
  const styles = useStyles();
  const { t } = useTranslation();
  const { data } = useSignalPositions();
  const count = data?.count ?? 0;
  const sk = useSkIcinde();

  if (sk) {
    return (
      <SkModulKarti
        testID="sk-activity-signal"
        baslik={t('activity.signalCard.title')}
        satir={t('activity.signalCard.description')}
        etiket={t('activity.signalCard.openSignal')}
        deger={String(count)}
        gorsel={IMAGES.signalBg}
        basildi={onPress}
      />
    );
  }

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

const useStyles = ekranStili(r => ({
  container: {
    paddingLeft: horizontalScale(16),
    backgroundColor: r('kart', K.cyanDark),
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
    color: r('metin', K.white),
  },
  description: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: r('metin', K.white),
  },
  divider: {
    height: horizontalScale(1),
    backgroundColor: r('cizgi', K.white20),
  },
  openSignalText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Bold',
    color: r('metin', K.white),
    marginVertical: verticalScale(16),
  },
}));
