import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export default StyleSheet.create({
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
    backgroundColor: COLORS.cyan,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(999),
  },
  upgradeButtonText: {
    color: COLORS.textDark,
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
  },
});
