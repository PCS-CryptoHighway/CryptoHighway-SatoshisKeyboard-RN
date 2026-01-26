import { StyleSheet, Text, View } from 'react-native';
import ActivityCard from './ActivityCard';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { moderateScale } from '../../../utils/metrics';
import { Icon } from '../../../components/Icon';

const SignalCard = () => {
  const { theme } = useTheme();

  return (
    <ActivityCard>
      <View style={styles.container}>
        <View style={styles.leftContainer}>
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            Implement Signals
          </Text>
        </View>
        <View style={styles.rightContainer}>
          <Icon name="password" fill={theme.colors.primary} />
        </View>
      </View>
    </ActivityCard>
  );
};

export default SignalCard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  leftContainer: {
    flex: 1,
  },
  title: {
    fontSize: moderateScale(17),
    fontFamily: 'Inter-Bold',
  },
  rightContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
