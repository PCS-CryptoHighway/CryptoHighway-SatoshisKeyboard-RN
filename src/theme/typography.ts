import { moderateScale } from '../utils/metrics';

export const TYPOGRAPHY = {
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(30),
  },
  tabTitle: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(22),
  },
  subtitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(20),
  },
  body: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(16),
  },
  bodySmall: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
  },
  caption: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  button: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  overline: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(10),
  },
};
