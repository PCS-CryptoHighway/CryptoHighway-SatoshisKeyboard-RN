import { StyleSheet, View, Pressable, Image, Text, Modal } from 'react-native';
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

import { useMarketSnapshot } from '../../../../hook/marketplace/marketplace.hook';
import { COLORS } from '../../../../theme/colors';
import { Icon } from '../../../../components/Icon';
import { useTranslation } from 'react-i18next';
import PriceInfoSheet from '../Sheet/PriceInfoSheet';

/**
 * ItemDescription - Seçili moda göre (Market/Limit) bilgi gösterir
 * Market: "1 GOLD ~ $1,900"
 * Limit: "BUY WHEN $1,800" (Tıklanabilir)
 */
const ItemDescription = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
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

    return (
      <Pressable onPress={handlePressLimit} style={styles.container}>
        <View style={styles.limitContainer}>
          <Text style={styles.limitText}>{t('terminal.limitTrigger')}</Text>
          <Text style={styles.limitValue}>
            1 {itemName} <Text style={{ color: COLORS.white }}>=</Text>{' '}
            {formattedLimit}
          </Text>
        </View>
        <Icon name={'right'} height={12} width={12} color={COLORS.white40} />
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

  const handlePriceInfo = () => {
    if (isLimitMode) return;
    // Sheet aç
    SheetAPI.open(
      'custom',
      {
        render: id => <PriceInfoSheet id={id} />,
      },
      {
        snapPoints: ['30%'],
        allowBackdropClose: true,
      },
    );
  };

  return (
    <Pressable style={styles.container} onPress={handlePriceInfo}>
      <View style={styles.rowContainer}>
        <Text style={styles.text}>
          1 {itemName} = {formattedPrice}
        </Text>
      </View>
      <View style={styles.rowContainer}>
        <View style={styles.fireContainer}>
          <Icon name={'fire'} height={12} width={12} />
          <Text style={styles.fireText}>{t('terminal.gasless')}</Text>
        </View>
        <Icon name={'right'} height={12} width={12} color={COLORS.white40} />
      </View>
    </Pressable>
  );
};

export default ItemDescription;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(40),
    alignItems: 'center',
    justifyContent: 'space-between', // Center content
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(16),
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  limitContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  underline: {
    height: 1,
    width: '100%',
    marginTop: 2,
    opacity: 0.5,
  },
  limitText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: COLORS.white,
    marginRight: horizontalScale(4),
  },
  limitValue: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
    color: COLORS.cyan,
  },
  text: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: COLORS.white60,
  },
  fireText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-SemiBold',
    color: COLORS.fire,
  },
  fireContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(3),
    paddingVertical: verticalScale(5),
    paddingHorizontal: horizontalScale(8),
    borderRadius: moderateScale(8),
    backgroundColor: COLORS.fire20,
  },
});
