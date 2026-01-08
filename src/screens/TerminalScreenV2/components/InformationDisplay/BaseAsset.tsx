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
import { formatDisplayValue } from '../../store/terminalStore';

const BaseAsset = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;
  const { data: wallet } = useWallet();

  // USD bakiyesini formatla
  const usdBalance = wallet?.usdBalance ?? '0';
  const formattedBalance = formatDisplayValue(usdBalance);

  return (
    <TouchableOpacity style={styles.baseAssetContainer}>
      <Image style={styles.baseAssetImage} />
      <View style={styles.baseAssetInfoContainer}>
        <Text style={[styles.baseAssetName, { color }]}>USD</Text>
        <View style={styles.baseAssetAmountContainer}>
          <Icon name="wallet" height={12} width={12} color={'#343330'} />
          <Text style={[styles.baseAssetAmount, { color }]}>
            {formattedBalance}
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
