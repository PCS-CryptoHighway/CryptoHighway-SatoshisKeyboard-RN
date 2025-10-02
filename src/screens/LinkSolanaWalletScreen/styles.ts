import { StyleSheet } from 'react-native';
import { TYPOGRAPHY } from '../../theme/typography';
import { horizontalScale, verticalScale } from '../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: horizontalScale(30),
  },
  walletImage: {
    height: horizontalScale(125),
    width: horizontalScale(125),
  },
  title: {
    ...TYPOGRAPHY.subtitle,
    fontFamily: 'DMSans-Bold',
  },
  subtitle: {
    ...TYPOGRAPHY.body,
    textAlign: 'center',
  },
});
