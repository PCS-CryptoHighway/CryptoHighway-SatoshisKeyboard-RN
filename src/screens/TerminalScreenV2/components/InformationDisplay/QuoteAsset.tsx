import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { COLORS } from '../../../../theme/colors';
import { verticalScale } from '../../../../utils/metrics';
import { Icon } from '../../../../components/Icon';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, horizontalScale } from '../../../../utils/metrics';
import { useTerminalStore, formatQuantity } from '../../store/terminalStore';
import { useUserItems } from '../../../../hook/inventory/inventory.hook';
import { useMemo } from 'react';

const QuoteAsset = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;

  // Store'dan state al
  const quantity = useTerminalStore(s => s.quantity);
  const selectedPair = useTerminalStore(s => s.selectedPair);
  const tradeMode = useTerminalStore(s => s.tradeMode);

  // Kullanıcının envanter bilgisi
  const { data: userItemsData } = useUserItems();

  // Pair seçiliyse item bilgilerini göster
  const itemName = selectedPair?.baseItemName ?? 'ITEM';
  const itemImage = selectedPair?.baseItemImageUrl;
  const lastPrice = selectedPair?.lastPrice
    ? parseFloat(selectedPair.lastPrice)
    : 0;
  const priceChange = selectedPair?.priceChange24h
    ? parseFloat(selectedPair.priceChange24h)
    : 0;

  // Kullanıcının bu itemden kaç adet sahip olduğu
  const ownedQuantity = useMemo(() => {
    if (!selectedPair?.baseItemId || !userItemsData) return 0;

    const userItems = userItemsData.pages.flatMap(p => p.data);
    const userItem = userItems.find(
      item => item.itemId === selectedPair.baseItemId,
    );
    return userItem?.availableQuantity ?? 0;
  }, [selectedPair?.baseItemId, userItemsData]);

  // Toplam değer hesapla
  const totalValue = quantity * lastPrice;
  const formattedTotal = totalValue.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const priceChangeText = `(${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(
    2,
  )}%)`;

  return (
    <View style={styles.quoteAssetContainer}>
      <View style={styles.quoteAssetLeft}>
        {itemImage ? (
          <Image source={{ uri: itemImage }} style={styles.quoteAssetImage} />
        ) : (
          <View style={[styles.quoteAssetImage, styles.imagePlaceholder]} />
        )}
        <View style={styles.quoteAssetInfoContainer}>
          <Text style={[styles.quoteAssetName, { color }]}>{itemName}</Text>
          <View style={styles.quoteAssetAmountContainer}>
            <Icon name="wallet" height={12} width={12} color={'#343330'} />
            <Text style={[styles.quoteAssetAmount, { color }]}>
              {formatQuantity(ownedQuantity)}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.rightContainer}>
        {/* Quantity - numpad ile değişen kısım */}
        <Text style={[styles.quantityText, { color }]}>
          {formatQuantity(quantity)}
        </Text>
        <Text style={[styles.amountText, { color: theme.colors.text.muted3 }]}>
          {formattedTotal} {priceChangeText}
        </Text>
      </View>
    </View>
  );
};

export default QuoteAsset;

const styles = StyleSheet.create({
  quoteAssetContainer: {
    paddingHorizontal: horizontalScale(16),
    borderBottomWidth: 1,
    borderColor: COLORS.white + '1A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: verticalScale(55),
  },
  quoteAssetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quoteAssetImage: {
    width: horizontalScale(32),
    height: horizontalScale(32),
    borderRadius: horizontalScale(16),
  },
  imagePlaceholder: {
    backgroundColor: '#2a2a3a',
  },
  quoteAssetInfoContainer: {
    marginLeft: horizontalScale(8),
  },
  quoteAssetAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quoteAssetAmount: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-SemiBold',
    marginLeft: horizontalScale(4),
  },
  quoteAssetName: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Regular',
  },
  rightContainer: {
    alignItems: 'flex-end',
  },
  quantityText: {
    fontSize: moderateScale(17),
    fontFamily: 'Inter-Bold',
    textAlign: 'right',
  },
  amountText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
});
