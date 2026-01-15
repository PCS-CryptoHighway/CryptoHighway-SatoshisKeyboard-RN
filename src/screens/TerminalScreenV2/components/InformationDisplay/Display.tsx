import { View, StyleSheet, Image, Text } from 'react-native';
import { moderateScale, verticalScale } from '../../../../utils/metrics';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { useTerminalStore, formatQuantity } from '../../store/terminalStore';
import { useMarketQuote } from '../../../../hook/marketplace/marketplace.hook';
import { useMemo } from 'react';

const Display = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;

  // Store'dan state al
  const quantity = useTerminalStore(s => s.quantity);
  const maxQuantity = useTerminalStore(s => s.maxQuantity);
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);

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

  // Tahmini toplam fiyat (quote API'den geliyor)
  const estimatedTotal = quoteData?.estimatedTotal
    ? parseFloat(quoteData.estimatedTotal)
    : 0;

  // Fiyat formatla
  const formattedTotal = estimatedTotal.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // Seçili item bilgileri
  const itemName = selectedPair?.baseItemName ?? 'Select Pair';
  const itemImage = selectedPair?.baseItemImageUrl;

  console.log('selectedPair', selectedPair);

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

      {/* Tahmini toplam fiyat - Quote API'den */}
      <Text style={[styles.amountText, { color }]}>
        {quantity === 0 ? '$0.00' : isQuoteLoading ? '...' : formattedTotal}
      </Text>

      {/* Quantity bilgisi ve max available */}
      <Text
        style={[styles.quoteAmountText, { color: theme.colors.text.muted3 }]}
      >
        ~{formatQuantity(quantity)} {itemName}
        {maxQuantity > 0 && ` (max: ${formatQuantity(maxQuantity)})`}
        {maxQuantity === 0 && selectedPair && ' (not available)'}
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
  imagePlaceholder: {
    backgroundColor: '#2a2a3a',
  },
  amountText: {
    fontSize: moderateScale(26),
    fontFamily: 'Inter-Bold',
  },
  quoteAmountText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
});
