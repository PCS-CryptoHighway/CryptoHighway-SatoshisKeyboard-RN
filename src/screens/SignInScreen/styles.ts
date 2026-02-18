import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(16),
  },
  subtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white40,
    marginLeft: moderateScale(20) + horizontalScale(16),
    marginTop: verticalScale(4),
  },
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
  spacer: {
    flex: 1,
    minHeight: verticalScale(24),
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
