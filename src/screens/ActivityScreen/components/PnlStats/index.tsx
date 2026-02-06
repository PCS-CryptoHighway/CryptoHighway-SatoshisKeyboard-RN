import { StyleSheet, Text, View } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';
import { Icon } from '../../../../components/Icon';
import Spacer from '../../../../components/Spacer';
import Pnl24h from './Pnl24h';
import Pnl7d from './Pnl7d';

const PnlStats = () => {
  return (
    <View style={styles.container}>
      <Icon name="chart" height={16} width={16} />
      <Spacer width={horizontalScale(2)} />
      <Text style={styles.title}>PnL</Text>
      <Spacer width={horizontalScale(24)} />
      <Text style={styles.pnlText}>24h</Text>
      <Spacer width={horizontalScale(8)} />
      <Pnl24h />
      <Spacer width={horizontalScale(8)} />
      <View style={styles.dot} />
      <Spacer width={horizontalScale(8)} />
      <Text style={styles.pnlText}>7d</Text>
      <Spacer width={horizontalScale(8)} />
      <Pnl7d />
      <View style={{ flex: 1 }} />
      <Icon name="right" height={16} width={16} color={COLORS.white20} />
    </View>
  );
};

export default PnlStats;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    marginHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(12),
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: COLORS.cyan,
  },
  pnlText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.white60,
  },
  dot: {
    width: horizontalScale(4),
    height: horizontalScale(4),
    borderRadius: 8,
    backgroundColor: COLORS.white20,
  },
});
