import { StyleSheet, Text, View } from 'react-native';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

type PnlCardProps = {
  title: string;
  value: string;
  percentage: string;
};

const PnlCard = ({ title, value, percentage }: PnlCardProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.percentage}>{percentage}</Text>
    </View>
  );
};

export default PnlCard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: moderateScale(12),
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(12),
    gap: verticalScale(12),
  },
  title: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.white60,
  },
  value: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
    color: COLORS.white,
  },
  percentage: {
    fontFamily: 'Inter-Light',
    fontSize: moderateScale(11),
    color: COLORS.white40,
  },
});
