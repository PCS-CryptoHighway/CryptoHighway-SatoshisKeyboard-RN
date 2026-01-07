import { View, StyleSheet, Image, Text } from 'react-native';
import { moderateScale, verticalScale } from '../../../../utils/metrics';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';

const Display = () => {
  const { theme } = useTheme();
  const color = theme.colors.onBackground;
  return (
    <View style={styles.container}>
      <Image style={styles.itemImage} />
      <Text style={[styles.amountText, { color }]}>$121,234,123.23</Text>
      <Text
        style={[styles.goldAmountText, { color: theme.colors.text.muted3 }]}
      >
        ~3400 GOLD
      </Text>
    </View>
  );
};

export default Display;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(200),
  },
  itemImage: {
    width: verticalScale(100),
    position: 'absolute',
    zIndex: -999,
    height: verticalScale(100),
  },
  amountText: {
    fontSize: moderateScale(26),
    fontFamily: 'Inter-Bold',
  },
  goldAmountText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
  },
});
