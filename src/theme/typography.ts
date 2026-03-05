import { moderateScale } from '../utils/metrics';

export const TYPOGRAPHY = {
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(30),
  },
  tabTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
  },
  subtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(20),
  },
  body: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(16),
  },
  bodySmall: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
  },
  caption: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
  },
  button: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
  },
  overline: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(10),
  },
};
