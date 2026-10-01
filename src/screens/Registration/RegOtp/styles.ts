import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { sharedStiller } from '../shared/styles';

const useStyles = ekranStili(r => ({
  ...sharedStiller(r),
  pinCodeContainer: {
    borderWidth: moderateScale(1),
    borderColor: r('cizgi', K.white10),
    width: horizontalScale(85),
    height: verticalScale(64),
    borderRadius: moderateScale(16),
    backgroundColor: "transparent",
  },
  pinCodeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: r('metin', K.white),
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
    color: r('solukIkincil', K.white40),
  },
  resendLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('vurgu', K.cyan),
  },
  resendTimer: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('solukIkincil', K.white40),
  },
}));

export default useStyles;
