import { Text, View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useWallet } from '../../../hook/profile/profile.hook';
import { moderateScale } from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { formatNumberShort } from '../../../utils/price';

type WalletTitleProps = {
  style?: StyleProp<ViewStyle>;
};

const WalletTitle = ({ style }: WalletTitleProps) => {
  const { data } = useWallet();
  const { theme } = useTheme();
  const formattedNumber = formatNumberShort(data?.usdBalance || 0);
  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.balanceText, { color: theme.colors.onBackground }]}>
        {'$' + formattedNumber}
      </Text>
    </View>
  );
};

export default WalletTitle;

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceText: {
    fontSize: moderateScale(54),
    fontFamily: 'Inter-Medium',
  },
});
