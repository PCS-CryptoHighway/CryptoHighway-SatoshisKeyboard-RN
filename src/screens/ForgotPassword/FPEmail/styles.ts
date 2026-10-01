import { moderateScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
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
}));

export default useStyles;
