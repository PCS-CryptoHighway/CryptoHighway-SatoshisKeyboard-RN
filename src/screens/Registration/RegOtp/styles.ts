import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { sharedStyles } from '../shared/styles';

export default StyleSheet.create({
  ...sharedStyles,
  pinCodeContainer: {
    borderWidth: moderateScale(1),
    borderColor: COLORS.white10,
    width: horizontalScale(85),
    height: verticalScale(64),
    borderRadius: moderateScale(16),
    backgroundColor: "transparent",
  },
  pinCodeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: COLORS.white,
  },
  resendRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
  resendLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.cyan,
  },
  resendTimer: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
});
