import { View, Text, StyleSheet, Image } from 'react-native';
import { COLORS } from '../../../../theme/colors';
import { verticalScale } from '../../../../utils/metrics';
import { Icon } from '../../../../components/Icon';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, horizontalScale } from '../../../../utils/metrics';
import { useTerminalStore, formatQuantity } from '../../store/terminalStore';
import { useUserItems } from '../../../../hook/inventory/inventory.hook';
import { useWallet } from '../../../../hook/profile/profile.hook';
import { useMemo } from 'react';

/**
 * ReceiveAsset - Kullanıcının ALDIĞI asset'i gösterir
 * BUY modunda: Base asset (Item)
 * SELL modunda: Quote asset (USD veya Item)
 */
const ReceiveAsset = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;
  const { data: wallet } = useWallet();
  const { data: userItemsData } = useUserItems();

  // Store'dan state al
  const quantity = useTerminalStore(s => s.quantity);
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Trade mode'a göre gösterilecek asset
  const assetInfo = useMemo(() => {
    if (!selectedPair) {
      return {
        name: 'ITEM',
        imageUrl: null,
        ownedBalance: 0,
      };
    }

    if (tradeMode === 'BUY') {
      // BUY modunda Base asset alıyoruz
      const userItems = userItemsData?.pages.flatMap(p => p.data) ?? [];
      const userItem = userItems.find(
        item => item.itemId === selectedPair.baseItemId,
      );
      return {
        name: selectedPair.baseItemName,
        imageUrl: selectedPair.baseItemImageUrl,
        ownedBalance: userItem?.availableQuantity ?? 0,
      };
    } else {
      // SELL modunda Quote asset alıyoruz (USD veya Item)
      if (selectedPair.quoteAsset === 'USD') {
        const usdBalance = parseFloat(wallet?.usdBalance ?? '0');
        return {
          name: 'USD',
          imageUrl: null, // USD için statik icon
          ownedBalance: usdBalance,
        };
      } else {
        // ITEM quote
        const userItems = userItemsData?.pages.flatMap(p => p.data) ?? [];
        const userItem = userItems.find(
          item => item.itemId === selectedPair.quoteItemId,
        );
        return {
          name: selectedPair.quoteItemName ?? 'Quote Item',
          imageUrl: selectedPair.quoteItemImageUrl,
          ownedBalance: userItem?.availableQuantity ?? 0,
        };
      }
    }
  }, [selectedPair, tradeMode, wallet, userItemsData]);

  // Tahmini alınacak miktar bilgisi (Display'den gelecek veya burada hesaplanacak)
  const lastPrice = selectedPair?.lastPrice
    ? parseFloat(selectedPair.lastPrice)
    : 0;
  const priceChange = selectedPair?.priceChange24h
    ? parseFloat(selectedPair.priceChange24h)
    : 0;

  // Tahmini toplam değer (basit hesaplama - gerçek değer Quote API'den gelecek)
  const estimatedValue = quantity * lastPrice;
  const formattedValue = estimatedValue.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const priceChangeText = `(${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(
    2,
  )}%)`;

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {assetInfo.imageUrl ? (
          <Image
            source={{ uri: assetInfo.imageUrl }}
            style={styles.assetImage}
          />
        ) : (
          <View style={[styles.assetImage, styles.imagePlaceholder]}>
            {assetInfo.name === 'USD' && <Text style={styles.usdIcon}>$</Text>}
          </View>
        )}
        <View style={styles.infoContainer}>
          <Text style={[styles.assetName, { color }]}>{assetInfo.name}</Text>
          <View style={styles.balanceContainer}>
            <Icon name="wallet" height={12} width={12} color={'#343330'} />
            <Text style={[styles.balanceText, { color }]}>
              {typeof assetInfo.ownedBalance === 'number' &&
              assetInfo.name === 'USD'
                ? assetInfo.ownedBalance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })
                : formatQuantity(assetInfo.ownedBalance as number)}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.rightSection}>
        {/* Quantity - numpad ile değişen kısım */}
        <Text style={[styles.quantityText, { color }]}>
          {formatQuantity(quantity)}
        </Text>
        <Text style={[styles.valueText, { color: theme.colors.text.muted3 }]}>
          {formattedValue} {priceChangeText}
        </Text>
      </View>
    </View>
  );
};

export default ReceiveAsset;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: horizontalScale(16),
    borderBottomWidth: 1,
    borderColor: COLORS.white + '1A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: verticalScale(55),
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  assetImage: {
    width: horizontalScale(32),
    height: horizontalScale(32),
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
    fontFamily: 'Inter-Regular',
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  quantityText: {
    fontSize: moderateScale(17),
    fontFamily: 'Inter-Bold',
    textAlign: 'right',
  },
  valueText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
});
