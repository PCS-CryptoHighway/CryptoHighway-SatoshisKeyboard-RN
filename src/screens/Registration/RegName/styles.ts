import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(16),
  },
  inputArea: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: verticalScale(60),
  },
  bigTextInput: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(28),
    color: r('metin', K.white),
    textAlign: 'center',
    paddingHorizontal: horizontalScale(16),
  },
}));

export default useStyles;
