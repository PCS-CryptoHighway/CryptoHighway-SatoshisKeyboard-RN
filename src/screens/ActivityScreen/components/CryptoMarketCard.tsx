import { StyleSheet, View, Text } from 'react-native';
import ActivityCard from './ActivityCard';
import { moderateScale } from '../../../utils/metrics';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';

const CryptoMarketCard = () => {
  const { theme } = useTheme();
  return (
    <ActivityCard>
      <View style={styles.container}>
        <View style={styles.leftContainer}>
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>
            Crypto Market
          </Text>
        </View>
      </View>
      <View style={styles.rightContainer}>
      </View>
    </ActivityCard>
  );
};

export default CryptoMarketCard;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  leftContainer: {
    flex: 1,
  },
  rightContainer: {
    flex: 1,
  },
  title: {
    fontSize: moderateScale(17),
    fontFamily: "Inter-Bold",
  },
});