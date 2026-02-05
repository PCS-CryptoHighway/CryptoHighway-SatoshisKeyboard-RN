import { StyleSheet, View, Pressable, Image } from 'react-native';
import {
  verticalScale,
  horizontalScale,
  moderateScale,
} from '../../../../utils/metrics';
import GradientText from '../../../../components/GradientText';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { useTerminalStore } from '../../store/terminalStore';
import { SheetAPI } from '../../../../store/sheetStore';
import LimitPriceSheet from '../Sheet/LimitPriceSheet'; // Will create this next
import EditIcon from '../../../../assets/icons/edit.svg'; // Hypothetical icon, or use text decoration

import { useMarketSnapshot } from '../../../../hook/marketplace/marketplace.hook';

/**
 * ItemDescription - Seçili moda göre (Market/Limit) bilgi gösterir
 * Market: "1 GOLD ~ $1,900"
 * Limit: "BUY WHEN $1,800" (Tıklanabilir)
 */
const ItemDescription = () => {
  const { theme } = useTheme();
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const activeFilter = useTerminalStore(s => s.activeFilter);
  const limitPrice = useTerminalStore(s => s.limitPrice);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Real-time data fetching
  const { data: snapshot } = useMarketSnapshot(selectedPair?.id ?? null);

  // Pair seçili değilse boş göster
  if (!selectedPair) {
    return <View style={styles.container} />;
  }

  const itemName = selectedPair.baseItemName;
  const isLimitMode = activeFilter === 'time'; // 'time' = Limit Order

  const handlePressLimit = () => {
    if (!isLimitMode) return;
    // Sheet aç
    SheetAPI.open(
      'custom',
      {
        render: id => <LimitPriceSheet id={id} />,
      },
      {
        snapPoints: ['90%'],
        backgroundStyle: { backgroundColor: theme.colors.background },
        allowBackdropClose: true,
      },
    );
  };

  // Limit Mode Text
  if (isLimitMode) {
    const formattedLimit = limitPrice.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

    const actionText = tradeMode === 'BUY' ? 'BUY WHEN' : 'SELL WHEN';

    return (
      <Pressable onPress={handlePressLimit} style={styles.container}>
        <View style={styles.limitContainer}>
          <GradientText
            color={[theme.colors.primary, theme.colors.primaryActive]}
            fontSize={12}
            fontFamily="Inter-SemiBold"
          >
            {actionText} {formattedLimit}
          </GradientText>
          {/* Edit indicator (optional) */}
          <View
            style={[
              styles.underline,
              { backgroundColor: theme.colors.primary },
            ]}
          />
        </View>
      </Pressable>
    );
  }

  // Market Mode Text (Default)
  // Snapshot varsa onu kullan (Canlı), yoksa statik veriyi kullan
  const lastPriceStr = snapshot?.lastPrice ?? selectedPair.lastPrice;
  const lastPrice = lastPriceStr ? parseFloat(lastPriceStr) : 0;

  const isUSD = selectedPair.quoteAsset === 'USD';

  const formattedPrice = isUSD
    ? lastPrice.toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })
    : `${lastPrice.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })}G`;

  // USD ise label boş, G ise zaten suffix ekledik o yüzden label'a gerek yok
  // const quoteLabel = '';

  return (
    <View style={styles.container}>
      <GradientText
        color={[theme.colors.primary, theme.colors.primaryActive]}
        fontSize={10}
        fontFamily="Inter-SemiBold"
      >
        1 {itemName} ~ {formattedPrice}
      </GradientText>
    </View>
  );
};

export default ItemDescription;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(38),
    alignItems: 'center',
    justifyContent: 'center', // Center content
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(16),
  },
  limitContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  underline: {
    height: 1,
    width: '100%',
    marginTop: 2,
    opacity: 0.5,
  },
});
