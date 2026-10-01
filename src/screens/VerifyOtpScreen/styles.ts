import { moderateScale, verticalScale } from '../../utils/metrics';
import { TYPOGRAPHY } from '../../theme/typography';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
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
    backgroundColor: r('girdi', K.surfaceDark),
    borderBottomColor: r('vurgu', K.primary),
  },
  pinCodeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(40),
    color: r('metin', K.white),
  },
  resendText: {
    ...TYPOGRAPHY.bodySmall,
    fontFamily: 'Inter-SemiBold',
    color: r('metin', K.white),
  },
  resendTime: {
    ...TYPOGRAPHY.bodySmall,
    color: r('metin', K.white),
  },
}));

export default useStyles;
