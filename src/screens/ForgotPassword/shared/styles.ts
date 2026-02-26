import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

// Re-export shared styles from Registration flow (identical design)
export { sharedStyles } from '../../Registration/shared/styles';

// Additional styles specific to ForgotPassword flow
export const fpSharedStyles = StyleSheet.create({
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
    color: COLORS.white40,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
  },
  errorContainerCenter: {
    justifyContent: 'center',
  },
});
