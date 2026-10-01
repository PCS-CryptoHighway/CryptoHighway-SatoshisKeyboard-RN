import { moderateScale, verticalScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

// Re-export shared styles from Registration flow (identical design)
export { useSharedStyles } from '../../Registration/shared/styles';

// Additional styles specific to ForgotPassword flow
export const useFpSharedStyles = ekranStili(r => ({
  buttonStyle: {
    height: verticalScale(52),
  },
  buttonTextStyle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(16),
  },
  verifyingContainer: {
    alignItems: 'center',
    marginTop: verticalScale(16),
  },
  verifyingText: {
    color: r('solukIkincil', K.white40),
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
  },
  errorContainerCenter: {
    justifyContent: 'center',
  },
}));
