import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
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
    color: r('solukIkincil', K.white40),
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
    backgroundColor: r('cizgi', K.white10),
  },
  dividerText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('solukIkincil', K.white40),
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
    color: r('solukIkincil', K.white40),
  },
  footerLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('soluk', K.white60),
  },
  // A-3: Apple (Android, bayrak açıkken) + SocialSectionV2 aynı satırda;
  // aralık SocialSectionV2'nin kendi aralığıyla aynı.
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: horizontalScale(27),
  },
}));

export default useStyles;
