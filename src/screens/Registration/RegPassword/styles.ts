import { moderateScale, verticalScale, horizontalScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { sharedStiller } from '../shared/styles';

const useStyles = ekranStili(r => ({
  ...sharedStiller(r),
  strengthContainer: {
    marginTop: verticalScale(16),
    gap: verticalScale(8),
  },
  strengthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  strengthDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
  },
  strengthText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
  },
}));

export default useStyles;
