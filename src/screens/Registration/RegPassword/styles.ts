import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale, horizontalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { sharedStyles } from '../shared/styles';

export default StyleSheet.create({
  ...sharedStyles,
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
});
