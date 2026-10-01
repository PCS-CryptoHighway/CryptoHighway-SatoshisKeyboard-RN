import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
  availableContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    marginTop: verticalScale(16),
    paddingLeft: horizontalScale(12),
  },
  availableText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: r('vurgu', K.cyan),
  },
}));

export default useStyles;
