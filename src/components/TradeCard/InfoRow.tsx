import { View, Text, StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from '../../utils/metrics';

export const InfoRow = ({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) => {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color }]}>{label}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(4),
  },
  label: { fontSize: moderateScale(12), fontFamily: 'DMSans-Medium' },
  value: { fontSize: moderateScale(12), fontFamily: 'DMSans-Medium' },
});
