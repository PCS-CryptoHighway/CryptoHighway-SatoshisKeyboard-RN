import { View, StyleSheet, Image, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { moderateScale, verticalScale } from '../../../../../../utils/metrics';
import { useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { yumusakParaMi } from '../../../../../../sk/para/yumusakPara';
import { useTerminalStore, formatQuantity } from '../../../../store/terminalStore';
import {
  useMarketQuote,
  useTradePairs,
} from '../../../../../../hook/marketplace/marketplace.hook';
import { useMemo } from 'react';

const Display = () => {
  const { t } = useTranslation();
  const r = useRenk();
  const color = r('metin', K.white2);

  // Store'dan state al
  const quantity = useTerminalStore(s => s.quantity);
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Data fetching
  const { data: allPairs } = useTradePairs();

  // Quote API'den gerçek fiyat hesapla
  const quoteParams = useMemo(() => {
    if (!selectedPair?.id || quantity <= 0) return null;
    return {
      tradePairId: selectedPair.id,
      side: tradeMode,
      quantity: quantity,
    };
  }, [selectedPair?.id, tradeMode, quantity]);

  const { data: quoteData, isLoading: isQuoteLoading } =
    useMarketQuote(quoteParams);

  // Calculate Values

  // 1. Actual Cost (USD)
  // 1. Actual Cost (USD)
  const activeFilter = useTerminalStore(s => s.activeFilter);
  const limitPrice = useTerminalStore(s => s.limitPrice);

  const actualCost =
    activeFilter === 'time'
      ? quantity * limitPrice
      : quoteData?.estimatedTotal
      ? parseFloat(quoteData.estimatedTotal)
      : 0;

  // 2. Gold Equivalent
  // Base Item 'Gold' ve kotası yumuşak para (sanal $) olan pair
  const goldPair = useMemo(() => {
    return allPairs?.find(
      p => p.baseItemName?.toLowerCase() === 'gold' && yumusakParaMi(p.quoteAsset),
    );
  }, [allPairs]);

  const goldLastPrice = goldPair?.lastPrice
    ? parseFloat(goldPair.lastPrice)
    : 0;

  // If quoteAsset is already Gold (i.e. NOT USD), then actualCost IS the gold value.
  // If quoteAsset is USD, we divide by Gold Price to get Gold amount.
  // İkisi de P1X defteri: oran birimsizdir (÷100 gerekmez).
  const isQuoteUSD = yumusakParaMi(selectedPair?.quoteAsset);

  const goldEquivalent = useMemo(() => {
    if (actualCost <= 0) return 0;
    if (!isQuoteUSD) return actualCost; // Already in Gold
    return goldLastPrice > 0 ? actualCost / goldLastPrice : 0;
  }, [actualCost, isQuoteUSD, goldLastPrice]);

  // Seçili item bilgileri
  const itemImage = selectedPair?.baseItemImageUrl;

  return (
    <View style={styles.container}>
      {/* Item görseli - background */}
      {itemImage && (
        <Image
          source={{ uri: itemImage }}
          style={styles.itemImage}
          resizeMode="contain"
        />
      )}

      {/* Quantity bilgisi - Main Display */}
      <Text style={[styles.amountText, { color }]}>
        {formatQuantity(quantity)}
      </Text>

      {/* Gold Equivalent - Sub Display */}
      <Text style={[styles.quoteAmountText, { color: r('amber', K.secondary) }]}>
        {isQuoteLoading
          ? t('action.calculating')
          : quantity === 0
          ? '≈ 0.00 Gold'
          : `≈ ${goldEquivalent.toLocaleString('en-US', {
              maximumFractionDigits: 2,
            })} Gold`}
      </Text>
    </View>
  );
};

export default Display;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(200),
  },
  itemImage: {
    width: verticalScale(100),
    position: 'absolute',
    zIndex: 0,
    height: verticalScale(100),
    borderRadius: verticalScale(50),
    opacity: 0.25,
    backgroundColor: 'transparent',
  },
  amountText: {
    fontSize: moderateScale(26),
    fontFamily: 'Inter-Bold',
  },
  quoteAmountText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
    marginTop: 4,
  },
});
