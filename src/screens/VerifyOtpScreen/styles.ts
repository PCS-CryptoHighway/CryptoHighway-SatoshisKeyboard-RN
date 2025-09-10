import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';
import { COLORS } from '../../theme/colors';

export default StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    marginTop: verticalScale(30),
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.title,
    fontSize: moderateScale(20),
    alignSelf: 'flex-start',
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    alignSelf: 'flex-start',
  },
  pinCodeContainer: {
    height: verticalScale(70),
    width: verticalScale(70),
    borderRadius: moderateScale(4),
    borderWidth: 0,
    borderBottomWidth: moderateScale(1.5),
    backgroundColor: COLORS.surfaceDark,
    borderBottomColor: COLORS.primary,
  },
  pinCodeText: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(40),
    color: COLORS.white,
  },
  resendText: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'DMSans-SemiBold',
    color: COLORS.white,
  },
  resendTime: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.white,
  },
});
