import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';

export default StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
    alignItems: 'center',
    justifyContent: 'space-evenly',
    width: '100%',
    paddingVertical: verticalScale(60),
  },
  logo: {},
  title: {
    ...TYPOGRAPHY.title,
  },
  buttonContainer: {
    width: '100%',
    gap: verticalScale(22),
  },
  or: {
    ...TYPOGRAPHY.bodySmall,
  },
});
