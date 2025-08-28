import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';

export default StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
    width: '100%',
  },
  logo: {
    marginTop: verticalScale(127),
  },
  title: {
    ...TYPOGRAPHY.title,
    marginTop: verticalScale(54),
    marginBottom: verticalScale(72),
  },
  buttonContainer: {
    width: '100%',
    gap: verticalScale(22),
  },
  or: {
    marginBottom: verticalScale(42),
    marginTop: verticalScale(46),
    ...TYPOGRAPHY.bodySmall,
  },
});
