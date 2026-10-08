import React from 'react';
import { View, Text, Image } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { kurEtiketi } from '../../../sk/para/kurAdi';
import { kotaTutari } from '../../../sk/para/yumusakPara';
import { seciliParaDili } from '../../../sk/para/sanalDolar';
import { useTranslation } from 'react-i18next';
import { useTerminalStore } from '../../TerminalScreen/store/terminalStore';
import { Icon } from '../../../components/Icon';

interface OrderSummaryProps {
  limitPrice?: number;
}

const OrderSummary = ({ limitPrice: propLimitPrice }: OrderSummaryProps) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const storeLimitPrice = useTerminalStore(s => s.limitPrice);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  const limitPrice =
    propLimitPrice !== undefined ? propLimitPrice : storeLimitPrice;

  if (!selectedPair) {
    return null;
  }

  const itemName = selectedPair.baseItemName;
  const leftImage =
    tradeMode === 'BUY'
      ? selectedPair.quoteItemImageUrl
      : selectedPair.baseItemImageUrl;
  const rightImage =
    tradeMode === 'BUY'
      ? selectedPair.baseItemImageUrl
      : selectedPair.quoteItemImageUrl;

  // Limit fiyatı kota birimindedir (store P1X): yumuşak parada sanal $ (÷100), eşyada adıyla.
  const kotaAdi = kurEtiketi(selectedPair.quoteAsset, selectedPair.quoteItemName);
  const formattedLimit = kotaTutari(
    limitPrice,
    selectedPair.quoteAsset,
    seciliParaDili(),
    n => `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${kotaAdi}`,
  );

  return (
    <View style={styles.container}>
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryText}>{t('limitOrder.orderSummary')}</Text>
        <View style={styles.swapContainer}>
          <Image
            style={styles.assetImage}
            source={leftImage ? { uri: leftImage } : undefined}
          />
          <Icon name="arrow-right" size={12} color={r('metin', K.white)} />
          <Image
            style={styles.assetImage}
            source={rightImage ? { uri: rightImage } : undefined}
          />
        </View>
      </View>
      <View style={styles.separator} />
      <View style={styles.limitContainer}>
        <Text style={styles.limitText}>{t('limitOrder.triggerWhen')}</Text>
        <Text style={styles.limitValue}>
          1 {itemName} <Text style={{ color: r('metin', K.white) }}>=</Text>{' '}
          {formattedLimit}
        </Text>
      </View>
    </View>
  );
};

export default OrderSummary;

const useStyles = ekranStili(r => ({
  container: {
    marginHorizontal: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    borderRadius: moderateScale(16),
    backgroundColor: r('kart', K.black20),
  },
  summaryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryText: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
    color: r('soluk', K.white60),
  },
  separator: {
    height: horizontalScale(1),
    backgroundColor: r('cizgi', K.white10),
    marginVertical: verticalScale(16),
  },
  swapContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
  },
  assetImage: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    borderRadius: 24,
  },
  limitContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  limitText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: r('metin', K.white),
    marginRight: horizontalScale(4),
  },
  limitValue: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
    color: r('vurgu', K.cyan),
  },
}));
