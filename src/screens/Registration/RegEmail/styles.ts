import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { sharedStyles } from '../shared/styles';

export default StyleSheet.create({
  ...sharedStyles,
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.white10,
  },
  dividerText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.white40,
    marginHorizontal: horizontalScale(16),
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
  footerLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.white60,
  },
});
