import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../../../utils/metrics';
import { ekranStili, useRenk } from '../../../../../../sk/ekran/tema';
import { K } from '../../../../../../sk/ekran/klasik';
import { SheetAPI } from '../../../../../../store/sheetStore';
import { Icon } from '../../../../../../components/Icon';
import Spacer from '../../../../../../components/Spacer';
import { useTranslation } from 'react-i18next';
import { useTerminalStore, formatQuantity } from '../../../../store/terminalStore';
import {
  useMarketQuote,
  useTradePairs,
} from '../../../../../../hook/marketplace/marketplace.hook';
import { useMemo } from 'react';
import { kurEtiketi } from '../../../../../../sk/para/kurAdi';
import { yumusakParaMi } from '../../../../../../sk/para/yumusakPara';
import { p1xMetni } from '../../../../../../sk/para/sanalDolar';
import { seciliParaDili, yuzdeSabit } from '../../../../../../sk/sayi/sayi';

type PriceInfoSheet = {
  id: string;
};

const PriceInfoSheet = ({ id }: PriceInfoSheet) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();

  // Store state
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const quantity = useTerminalStore(s => s.quantity);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Data fetching
  const { data: allPairs, isLoading: isPairsLoading } = useTradePairs();

  // Market Quote (for Price Impact)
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

  // ================= CACHE / MEMOS =================

  // 1. Find Live Pair Data (to ensure Last Price is fresh)
  // selectedPair from store might be stale.
  const currentPair = useMemo(() => {
    return allPairs?.find(p => p.id === selectedPair?.id) || selectedPair;
  }, [allPairs, selectedPair]);

  // 2. Find GOLD/USD Pair (Global Benchmark)
  const goldUsdPair = useMemo(() => {
    return allPairs?.find(
      p => p.baseItemName?.toLowerCase() === 'gold' && yumusakParaMi(p.quoteAsset),
    );
  }, [allPairs]);

  const goldUsdPrice = goldUsdPair?.lastPrice
    ? parseFloat(goldUsdPair.lastPrice)
    : 0;

  // 3. Calculate RATE (1 Unit of BASE -> GOLD)
  const rateValue = useMemo(() => {
    if (!currentPair || !allPairs || goldUsdPrice <= 0) return 0;

    const baseLastPrice = currentPair.lastPrice
      ? parseFloat(currentPair.lastPrice)
      : 0;

    // A. If Quote is GOLD -> Rate is just LastPrice
    if (currentPair.quoteAsset === 'ITEM') {
      // Special Case: Direct GOLD pairs (e.g. Silver/Gold)
      if (currentPair.quoteItemName?.toLowerCase() === 'gold') {
        return baseLastPrice;
      }

      // B. If Quote is valid ITEM (e.g. Silver/Diamond) -> Find its Gold value
      // Recursive step: Value of 1 QuoteItem in Gold
      // Look for QuoteItem/GOLD
      const quoteToGoldPair = allPairs.find(
        p =>
          p.baseItemId === currentPair.quoteItemId &&
          p.quoteItemName?.toLowerCase() === 'gold',
      );

      if (quoteToGoldPair?.lastPrice) {
        const quoteItemGoldPrice = parseFloat(quoteToGoldPair.lastPrice);
        return baseLastPrice * quoteItemGoldPrice;
      }

      // Fallback: QuoteItem/USD -> Convert to Gold
      const quoteToUsdPair = allPairs.find(
        p => p.baseItemId === currentPair.quoteItemId && yumusakParaMi(p.quoteAsset),
      );
      if (quoteToUsdPair?.lastPrice) {
        const quoteItemUsdPrice = parseFloat(quoteToUsdPair.lastPrice);
        return (baseLastPrice * quoteItemUsdPrice) / goldUsdPrice;
      }

      return 0; // Could not find path to Gold
    }

    // C. If Quote is USD
    if (yumusakParaMi(currentPair.quoteAsset)) {
      console.log('Calculating Rate (USD Pair):', {
        baseLastPrice,
        goldUsdPrice,
        result: baseLastPrice / goldUsdPrice,
      });
      return baseLastPrice / goldUsdPrice;
    }

    return 0;
  }, [currentPair, allPairs, goldUsdPrice]);

  // 4. Calculate PRICE IMPACT
  // Positive: Price is Higher than Last Price
  // Negative: Price is Lower than Last Price
  const priceImpact = useMemo(() => {
    if (!currentPair?.lastPrice || !quoteData?.estimatedTotal || quantity <= 0)
      return 0;

    const lastPrice = parseFloat(currentPair.lastPrice);
    const estimatedTotal = parseFloat(quoteData.estimatedTotal);

    // Theoretical Total (if filled exactly at Last Price)
    const theoreticalTotal = quantity * lastPrice;

    if (theoreticalTotal === 0) return 0;

    // Signed Percentage
    return ((estimatedTotal - theoreticalTotal) / theoreticalTotal) * 100;
  }, [currentPair?.lastPrice, quoteData?.estimatedTotal, quantity]);

  // Formatters
  const formattedRate =
    rateValue === 0
      ? '...'
      : `1 ${selectedPair?.baseItemName} ≈ ${rateValue.toLocaleString('en-US', {
          maximumFractionDigits: 4,
        })} Gold`;

  const dil = seciliParaDili();
  const formattedImpact = useMemo(() => {
    if (isQuoteLoading) return '...';
    if (quantity === 0) return yuzdeSabit(0, dil);

    const absImpact = Math.abs(priceImpact);
    const sign = priceImpact > 0 ? '>' : '<';

    // Equal
    if (absImpact < 0.01) return `~ ${yuzdeSabit(0, dil)}`;

    return `${sign} ${yuzdeSabit(absImpact, dil)}`;
  }, [isQuoteLoading, quantity, priceImpact, dil]);

  // Minimum Received Logic
  // BUY -> We receive Base Asset (Quantity)
  // SELL -> We receive Quote Asset (Estimated Total)
  const minimumReceivedValue = useMemo(() => {
    if (tradeMode === 'BUY') {
      return `${formatQuantity(quantity)} ${selectedPair?.baseItemName || ''}`;
    }

    // SELL
    if (quoteData?.estimatedTotal) {
      // Yumuşak parada toplam P1X defteri → sanal $ ($ bir kez, KARAR 52 g).
      if (yumusakParaMi(selectedPair?.quoteAsset)) return p1xMetni(quoteData.estimatedTotal, seciliParaDili());
      const total = parseFloat(quoteData.estimatedTotal);
      return `${total.toLocaleString('en-US', {
        maximumFractionDigits: 2,
      })} ${kurEtiketi(selectedPair?.quoteAsset, selectedPair?.quoteItemName || '')}`;
    }

    return '...';
  }, [tradeMode, quantity, selectedPair, quoteData]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }} />
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={styles.text}>{t('terminal.priceInfo')}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Pressable
            style={styles.closeButton}
            onPress={() => SheetAPI.close(id)}
          >
            <Icon name="x" height={16} width={16} color={r('metin', K.white)} />
          </Pressable>
        </View>
      </View>
      <Spacer height={verticalScale(40)} />

      {isPairsLoading ? (
        <ActivityIndicator color={r('vurgu', K.primary)} />
      ) : (
        <>
          <PriceInfoItem label={t('terminal.rate')} value={formattedRate} />
          <PriceInfoItem
            label={t('terminal.priceImpact')}
            value={formattedImpact}
          />
          <PriceInfoItem
            label={t('terminal.minimumReceived')}
            value={minimumReceivedValue}
          />
        </>
      )}
    </View>
  );
};

export default PriceInfoSheet;

type PriceInfoRowProps = {
  label: string;
  value: string;
  valueColor?: string;
};

const PriceInfoItem = ({
  label,
  value,
  valueColor,
}: PriceInfoRowProps) => {
  const r = useRenk();
  const styles = useStyles();
  return (
    <View style={styles.priceInfoRow}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: valueColor ?? r('metin', K.white) }]}>{value}</Text>
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: {
    paddingHorizontal: horizontalScale(16),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    fontSize: moderateScale(20),
    fontFamily: 'Inter-Bold',
    color: r('metin', K.white),
  },
  closeButton: {
    height: verticalScale(32),
    width: verticalScale(32),
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
    borderRadius: 100,
    backgroundColor: r('girdi', K.white5),
  },
  priceInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(12),
  },
  label: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-SemiBold',
    color: r('soluk', K.white60),
  },
  value: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-SemiBold',
    // color handled via props
  },
}));
