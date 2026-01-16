import { StyleSheet, View } from 'react-native';
import { verticalScale, horizontalScale } from '../../../../utils/metrics';
import GradientText from '../../../../components/GradientText';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { useTerminalStore } from '../../store/terminalStore';

/**
 * ItemDescription - Seçili pair'in lastPrice bilgisini gösterir
 * Örnek: "1 SpeedMaster ~ $2,500"
 */
const ItemDescription = () => {
  const { theme } = useTheme();
  const selectedPair = useTerminalStore(s => s.selectedPair);

  // Pair seçili değilse boş göster
  if (!selectedPair) {
    return <View style={styles.container} />;
  }

  const itemName = selectedPair.baseItemName;
  const lastPrice = selectedPair.lastPrice
    ? parseFloat(selectedPair.lastPrice)
    : 0;

  // Fiyat formatı
  const formattedPrice = lastPrice.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  // Quote asset (USD veya item adı)
  const quoteLabel =
    selectedPair.quoteAsset === 'USD'
      ? ''
      : ` ${selectedPair.quoteItemName ?? ''}`;

  return (
    <View style={styles.container}>
      <GradientText
        color={[theme.colors.primary, theme.colors.primaryActive]}
        fontSize={10}
        fontFamily="Inter-SemiBold"
      >
        1 {itemName} ~ {formattedPrice}
        {quoteLabel}
      </GradientText>
    </View>
  );
};

export default ItemDescription;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(38),
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(16),
  },
});
