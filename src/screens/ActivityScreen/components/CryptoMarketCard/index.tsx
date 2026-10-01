import { View, Text, Image, Pressable } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { ekranStili, useSkIcinde } from '../../../../sk/ekran/tema';
import { ekT } from '../../../../sk/ekran/dil';
import { SkSanalDolarRozeti } from '../../../../sk/ekran/SkYuzey';
import { SkModulKarti } from '../../../../sk/ekran/ekranlar/SkActivityKartlari';
import { K } from '../../../../sk/ekran/klasik';
import { useTranslation } from 'react-i18next';
import { IMAGES } from '../../../../constants/images';
import Spacer from '../../../../components/Spacer';

import { useMarketFeed } from '../../../../hook/market/market.hook';

type CryptoMarketCardProps = {
  onPress: () => void;
};

const CryptoMarketCard = ({ onPress }: CryptoMarketCardProps) => {
  const styles = useStyles();
  const { t } = useTranslation();
  const { data } = useMarketFeed('positions');
  // data.pages[0] contains the first page with the count.
  const count = data?.pages?.[0]?.count ?? 0;
  const sk = useSkIcinde();

  if (sk) {
    return (
      <SkModulKarti
        testID="sk-activity-market"
        baslik={t('activity.cryptoMarketCard.title')}
        bilgi="ch.activity.market"
        rozet={<SkSanalDolarRozeti />}
        satir={ekT('activity.market.subtitle', 'Pro Trading · Blockchain')}
        etiket={t('activity.cryptoMarketCard.openPositions')}
        deger={String(count)}
        gorsel={IMAGES.cryptoMarketBg}
        basildi={onPress}
      />
    );
  }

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

const useStyles = ekranStili(r => ({
  container: {
    paddingLeft: horizontalScale(16),
    backgroundColor: r('kart', K.h330909),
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
  openPositionsText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Bold',
    color: r('metin', K.white),
    marginVertical: verticalScale(16),
  },
}));
