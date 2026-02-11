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
import { useTerminalStore, formatQuantity } from '../../store/terminalStore';
import { useUserItems } from '../../../../hook/inventory/inventory.hook';
import { useMemo } from 'react';

/**
 * PayAsset - Kullanıcının VERDİĞİ asset'i gösterir
 * BUY modunda: Quote asset (USD veya Item)
 * SELL modunda: Base asset (Item)
 */
const PayAsset = () => {
  const { theme } = useTheme();
  const { data: wallet } = useWallet();
  const { data: userItemsData } = useUserItems();

  // Store'dan state al
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const setSelectedPair = useTerminalStore(s => s.setSelectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Trade mode'a göre gösterilecek asset
  const assetInfo = useMemo(() => {
    if (!selectedPair) {
      return {
        name: 'Select Pair',
        imageUrl: null,
        balance: '--',
      };
    }

    if (tradeMode === 'BUY') {
      // BUY modunda Quote asset veriyoruz (USD veya Item)
      if (selectedPair.quoteAsset === 'USD') {
        const usdBalance = parseFloat(wallet?.usdBalance ?? '0');
        return {
          name: 'USD',
          imageUrl: null, // USD için statik icon kullanılabilir
          balance: usdBalance.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }),
        };
      } else {
        // ITEM quote - quoteItem bilgisi
        const userItems = userItemsData?.pages.flatMap(p => p.data) ?? [];
        const userItem = userItems.find(
          item => item.itemId === selectedPair.quoteItemId,
        );
        return {
          name: selectedPair.quoteItemName ?? 'Quote Item',
          imageUrl: selectedPair.quoteItemImageUrl,
          balance: formatQuantity(userItem?.availableQuantity ?? 0),
        };
      }
    } else {
      // SELL modunda Base asset veriyoruz
      const userItems = userItemsData?.pages.flatMap(p => p.data) ?? [];
      const userItem = userItems.find(
        item => item.itemId === selectedPair.baseItemId,
      );
      return {
        name: selectedPair.baseItemName,
        imageUrl: selectedPair.baseItemImageUrl,
        balance: formatQuantity(userItem?.availableQuantity ?? 0),
      };
    }
  }, [selectedPair, tradeMode, wallet, userItemsData]);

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
    <TouchableOpacity style={styles.container} onPress={openTradePairList}>
      {assetInfo.imageUrl ? (
        <Image source={{ uri: assetInfo.imageUrl }} style={styles.assetImage} />
      ) : (
        <View style={[styles.assetImage, styles.imagePlaceholder]}>
          {assetInfo.name === 'USD' && <Text style={styles.usdIcon}>$</Text>}
        </View>
      )}
      <View style={styles.infoContainer}>
        <View style={styles.assetNameContainer}>
          <Text style={styles.assetName}>{assetInfo.name}</Text>
          <Icon name="check-badge" height={12} width={12} />
          <Icon name="right" height={12} width={12} color={COLORS.white} />
        </View>

        <View style={styles.balanceContainer}>
          <Icon name="wallet" height={12} width={12} color={COLORS.white40} />
          <Text style={[styles.balanceText, { color: COLORS.white40 }]}>
            {assetInfo.balance}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default PayAsset;

const styles = StyleSheet.create({
  container: {
    paddingLeft: horizontalScale(16),
    borderBottomWidth: 1,
    borderColor: COLORS.white + '1A',
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(55),
  },
  assetImage: {
    width: horizontalScale(28),
    height: horizontalScale(28),
    borderRadius: horizontalScale(16),
  },
  imagePlaceholder: {
    backgroundColor: '#2a2a3a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  usdIcon: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
    color: '#4CAF50',
  },
  infoContainer: {
    marginLeft: horizontalScale(8),
  },
  balanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
    marginLeft: horizontalScale(4),
  },
  assetName: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Bold',
    color: COLORS.white,
  },
  assetNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
});
