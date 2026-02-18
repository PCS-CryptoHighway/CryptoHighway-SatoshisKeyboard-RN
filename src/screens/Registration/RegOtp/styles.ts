import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { sharedStyles } from '../shared/styles';

export default StyleSheet.create({
  ...sharedStyles,
  pinCodeContainer: {
    borderBottomWidth: moderateScale(1.5),
    borderColor: COLORS.white20,
    width: moderateScale(64),
    height: verticalScale(64),
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.white5,
  },
  pinCodeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(24),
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
