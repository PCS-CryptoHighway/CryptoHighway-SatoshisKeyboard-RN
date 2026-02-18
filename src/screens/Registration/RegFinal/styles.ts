import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale, horizontalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { sharedStyles } from '../shared/styles';

export default StyleSheet.create({
  ...sharedStyles,
  summaryContainer: {
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    gap: verticalScale(12),
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  summaryAvatar: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryAvatarText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: COLORS.dark,
  },
  summaryLabel: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.white40,
  },
  summaryValue: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.white,
  },
  summaryItem: {
    gap: verticalScale(2),
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.white10,
  },
});
