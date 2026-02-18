import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export default StyleSheet.create({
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
    color: COLORS.white,
    textAlign: 'center',
    paddingHorizontal: horizontalScale(16),
  },
});
