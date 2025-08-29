import { StyleSheet } from 'react-native';
import { TYPOGRAPHY } from '../../theme/typography';
import { verticalScale } from '../../utils/metrics';

export default StyleSheet.create({
  mainContainer: {
    flex: 1,
    width: '100%',
  },
  container: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    paddingVertical: verticalScale(60),
  },
  title: {
    ...TYPOGRAPHY.title,
  },
  or: {
    ...TYPOGRAPHY.bodySmall,
  },
});
