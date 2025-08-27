import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';

export default StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
    width: '100%',
  },
  logo: {
    marginTop: verticalScale(120),
    alignItems: 'center',
  },
  titleContainer: {
    marginTop: verticalScale(74),
    marginBottom: verticalScale(41),
  },
  title: {
    ...TYPOGRAPHY.title,
  },
  subtitleContainer: {
    marginBottom: verticalScale(41),
  },
  subtitle: {
    ...TYPOGRAPHY.subtitle,
  },
});
