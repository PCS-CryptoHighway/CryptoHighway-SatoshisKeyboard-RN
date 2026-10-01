import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(16),
  },
  scrollView: {
    flex: 1,
    marginBottom: verticalScale(8),
  },
  upgradeButton: {
    backgroundColor: r('vurgu', K.cyan),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(999),
  },
  upgradeButtonText: {
    color: r('vurguUstu', K.textDark),
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
}));

export default useStyles;
