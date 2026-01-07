import { View, Text, StyleSheet, Image } from 'react-native';
import { COLORS } from '../../../../theme/colors';
import { verticalScale } from '../../../../utils/metrics';
import { Icon } from '../../../../components/Icon';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale, horizontalScale } from '../../../../utils/metrics';

const QuoteAsset = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;
  return (
    <View style={styles.quoteAssetContainer}>
      <View style={styles.quoteAssetLeft}>
        <Image style={styles.quoteAssetImage} />
        <View style={styles.quoteAssetInfoContainer}>
          <Text style={[styles.quoteAssetName, { color }]}>ITEM</Text>
          <View style={styles.quoteAssetAmountContainer}>
            <Icon name="wallet" height={12} width={12} color={'#343330'} />
            <Text style={[styles.quoteAssetAmount, { color }]}>12</Text>
          </View>
        </View>
      </View>
      <View>
        <Text style={[styles.quantityText, { color }]}>4</Text>
        <Text style={[styles.amountText, { color: theme.colors.text.muted3 }]}>
          $371.319.982.264 (-%0,03)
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
  quantityText: {
    fontSize: moderateScale(17),
    fontFamily: 'Inter-Bold',
    textAlign: 'center',
  },
  amountText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
});
