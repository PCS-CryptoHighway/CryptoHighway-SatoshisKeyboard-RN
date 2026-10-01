import { Text, View } from 'react-native';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

type PnlCardProps = {
  title: string;
  value: string;
  percentage: string;
};

const PnlCard = ({ title, value, percentage }: PnlCardProps) => {
  const styles = useStyles();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.percentage}>{percentage}</Text>
    </View>
  );
};

export default PnlCard;

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    padding: moderateScale(12),
    backgroundColor: r('kart', K.white5),
    borderRadius: moderateScale(12),
    gap: verticalScale(12),
  },
  title: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: r('soluk', K.white60),
  },
  value: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
    color: r('metin', K.white),
  },
  percentage: {
    fontFamily: 'Inter-Light',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white40),
  },
}));
