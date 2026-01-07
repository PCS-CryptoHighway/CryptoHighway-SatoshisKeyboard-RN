import { Image, StyleSheet, View, Text } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { Icon } from '../../../../components/Icon';
import { COLORS } from '../../../../theme/colors';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';

const BaseAsset = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;
  return (
    <View style={styles.baseAssetContainer}>
      <Image style={styles.baseAssetImage} />
      <View style={styles.baseAssetInfoContainer}>
        <Text style={[styles.baseAssetName, { color }]}>USD</Text>
        <View style={styles.baseAssetAmountContainer}>
          <Icon name="wallet" height={12} width={12} color={'#343330'} />
          <Text style={[styles.baseAssetAmount, { color }]}>100</Text>
        </View>
      </View>
    </View>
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
