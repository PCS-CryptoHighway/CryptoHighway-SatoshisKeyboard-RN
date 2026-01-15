import { Image, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { Icon } from '../../../../components/Icon';
import { COLORS } from '../../../../theme/colors';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import Spacer from '../../../../components/Spacer';
import { useWallet } from '../../../../hook/profile/profile.hook';
import { TradePairListBody } from '../../../../components/Sheet/TradePairListBody';
import { SheetAPI } from '../../../../store/sheetStore';
import { useTerminalStore } from '../../store/terminalStore';

const BaseAsset = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;
  const { data: wallet } = useWallet();

  // Store'dan seçili pair'i al
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const setSelectedPair = useTerminalStore(s => s.setSelectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // BUY modunda: quote asset (USD veya item) verdiğimiz şey
  // SELL modunda: base item verdiğimiz şey
  const assetName =
    tradeMode === 'BUY'
      ? selectedPair?.quoteAsset === 'USD'
        ? 'USD'
        : selectedPair?.quoteItemName ?? 'Select Pair'
      : selectedPair?.baseItemName ?? 'Select Pair';

  // USD bakiyesini formatla (sadece USD quote için göster)
  const usdBalance = parseFloat(wallet?.usdBalance ?? '0');
  const formattedBalance = usdBalance.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  // Quote asset USD ise bakiyeyi göster
  const showUsdBalance =
    tradeMode === 'BUY' && selectedPair?.quoteAsset === 'USD';

  const openTradePairList = () => {
    SheetAPI.open(
      'custom',
      {
        render: id => (
          <TradePairListBody id={id} onSelect={pair => setSelectedPair(pair)} />
        ),
      },
      {
        allowBackdropClose: true,
        snapPoints: ['90%'],
        wrapWithBase: false,
      },
    );
  };

  return (
    <TouchableOpacity
      style={styles.baseAssetContainer}
      onPress={openTradePairList}
    >
      <View style={styles.baseAssetImage} />
      <View style={styles.baseAssetInfoContainer}>
        <Text style={[styles.baseAssetName, { color }]}>{assetName}</Text>
        <View style={styles.baseAssetAmountContainer}>
          <Icon name="wallet" height={12} width={12} color={'#343330'} />
          <Text style={[styles.baseAssetAmount, { color }]}>
            {showUsdBalance ? formattedBalance : '--'}
          </Text>
        </View>
      </View>
      <Spacer width={horizontalScale(8)} />
      <Icon name="right" height={14} width={8} color={COLORS.sectionTitle} />
    </TouchableOpacity>
  );
};

export default BaseAsset;

const styles = StyleSheet.create({
  baseAssetContainer: {
    paddingLeft: horizontalScale(16),
    borderBottomWidth: 1,
    borderColor: COLORS.white + '1A',
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(55),
  },
  baseAssetImage: {
    width: horizontalScale(32),
    height: horizontalScale(32),
    borderRadius: horizontalScale(16),
    backgroundColor: '#2a2a3a',
  },
  baseAssetInfoContainer: {
    marginLeft: horizontalScale(8),
  },
  baseAssetAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  baseAssetAmount: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
    marginLeft: horizontalScale(4),
  },
  baseAssetName: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Regular',
  },
});
