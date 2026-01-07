import { StyleSheet, Text, View } from 'react-native';
import { verticalScale, horizontalScale } from '../../../../utils/metrics';
import GradientText from '../../../../components/GradientText';
import { useTheme } from '../../../../providers/ThemeProvider/ThemeProvider';

const ItemDescription = () => {
  const { theme } = useTheme();
  return (
    <View style={styles.container}>
      <GradientText
        color={[theme.colors.primary, theme.colors.primaryActive]}
        fontSize={10}
        fontFamily="Inter-SemiBold"
      >
        1 GOLD ~ $90,2M
      </GradientText>
    </View>
  );
};

export default ItemDescription;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(38),
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(16),
  },
});
