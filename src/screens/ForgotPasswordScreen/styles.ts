import { StyleSheet } from 'react-native';
import { TYPOGRAPHY } from '../../theme/typography';
import { moderateScale, verticalScale } from '../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    marginTop: verticalScale(30),
  },
  title: {
    ...TYPOGRAPHY.title,
    fontSize: moderateScale(20),
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
  },
});
