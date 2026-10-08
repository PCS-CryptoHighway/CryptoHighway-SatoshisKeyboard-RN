import React, { useCallback } from 'react';
import { View, Text, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';
import BackHeader from '../../components/BackHeader';
import Spacer from '../../components/Spacer';
import Button from '../../components/Button';
import { useAppNavigation } from '../../hooks/useAppNavigation';
import { MainStackParamList } from '../../navigations/types';
import { useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { kurEtiketi } from '../../sk/para/kurAdi';
import { yumusakParaMi } from '../../sk/para/yumusakPara';
import { p1xMetni, seciliParaDili } from '../../sk/para/sanalDolar';
import { useStyles } from './styles';

type SwapDetailRouteProp = RouteProp<MainStackParamList, 'SwapDetailScreen'>;

const SwapDetailScreen = () => {
  const r = useRenk();
  const styles = useStyles();
  const { top, bottom } = useSafeAreaInsets();
  const { goBack } = useAppNavigation();
  const { t, i18n } = useTranslation();
  const { params } = useRoute<SwapDetailRouteProp>();
  const { trade } = params;

  const isBuyer = trade.role === 'buyer';

  const baseName = trade.baseItemName;
  const baseImage = trade.baseItemImageUrl ?? '';
  // İşlem kotayı adla taşır (Server `?? 'P1X'`): yumuşak parada ad VIRTUAL $ / SANAL $,
  // tutar P1X defteri → sanal $ (÷100, `$` bir kez — KARAR 52 g).
  const yumusak = yumusakParaMi(trade.quoteItemName);
  const quoteName = kurEtiketi(trade.quoteItemName);
  const kotaMetni = (ham: string) =>
    yumusak ? p1xMetni(ham, seciliParaDili()) : `${Number(ham).toLocaleString()} ${quoteName}`;
  const quoteImage = trade.quoteItemImageUrl ?? '';

  const fromName = isBuyer ? quoteName : baseName;
  const toName = isBuyer ? baseName : quoteName;
  const fromImage = isBuyer ? quoteImage : baseImage;
  const toImage = isBuyer ? baseImage : quoteImage;

  const paidText = isBuyer
    ? `-${kotaMetni(trade.totalAmount)}`
    : `-${trade.quantity} ${baseName}`;

  const receivedText = isBuyer
    ? `+${trade.quantity} ${baseName}`
    : `+${kotaMetni(trade.totalAmount)}`;

  const rateText = `1 ${baseName} = ${kotaMetni(trade.price)}`;

  const handleGoBack = useCallback(() => goBack(), [goBack]);

  return (
    <View style={[styles.container, { paddingTop: top, paddingBottom: bottom }]}>
      <BackHeader title={t('lastTransaction.filter.swapdetail')} onPress={handleGoBack} />

      {/* Top section - centered asset visuals */}
      <View style={styles.topSection}>
        <View style={styles.imageWrapper}>
          {fromImage ? (
            <Image source={{ uri: fromImage }} style={styles.backImage} />
          ) : null}
          <View style={styles.frontImageOuter}>
            {toImage ? (
              <Image source={{ uri: toImage }} style={styles.frontImage} />
            ) : null}
          </View>
        </View>
        <Spacer height={24} />
        <Text style={styles.directionText}>
          {fromName} → {toName}
        </Text>
      </View>

      {/* Detail card - pushed to bottom by flex:1 above */}
      <View style={styles.detailsCard}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{t('swapDetail.paid')}</Text>
          <Text
            style={[styles.detailValue, { color: r('zarar', K.tradeSell) }]}
          >
            {paidText}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{t('swapDetail.received')}</Text>
          <Text
            style={[styles.detailValue, { color: r('kazanc', K.tradeBuy) }]}
          >
            {receivedText}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{t('swapDetail.rate')}</Text>
          <Text style={[styles.detailValue, { color: r('metin', K.white) }]}>
            {rateText}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{t('swapDetail.status')}</Text>
          <Text
            style={[styles.detailValue, { color: r('kazanc', K.tradeBuy) }]}
          >
            {t('swapDetail.statusSuccess', { defaultValue: 'Success' })}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>{t('swapDetail.date created')}</Text>
          <Text style={[styles.detailValue, { color: r('metin', K.white) }]}>
            {dayjs(trade.executedAt)
              .locale(i18n.language)
              .format('D MMMM YYYY, HH:mm:ss')}
          </Text>
        </View>
      </View>

      <View style={styles.dismissButton}>
        <Button
          label={t('swapDetail.dismiss')}
          filled
          color={[r('girdi', K.white5), r('metin', K.white)]}
          onPress={handleGoBack}
        />
      </View>
    </View>
  );
};

export default SwapDetailScreen;
