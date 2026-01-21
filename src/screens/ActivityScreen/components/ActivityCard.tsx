import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from '../../../utils/metrics';

import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';

type ActivityCardProps = {
  children: React.ReactNode;
};

const ActivityCard = ({ children }: ActivityCardProps) => {
  const { theme } = useTheme();

  return (
    <LinearGradient
      colors={[theme.colors.activityCardStart, theme.colors.primary]}
      locations={[0.6, 1.0]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.container}
    >
      {children}
    </LinearGradient>
  );
};

export default ActivityCard;

const styles = StyleSheet.create({
  container: {
    height: verticalScale(105),
    borderRadius: moderateScale(14),
    padding: moderateScale(16),
  },
});
