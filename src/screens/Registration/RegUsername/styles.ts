import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export default StyleSheet.create({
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
    color: COLORS.cyan,
  },
});
