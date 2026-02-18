import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale, horizontalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';
import { sharedStyles } from '../shared/styles';

export default StyleSheet.create({
  ...sharedStyles,
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(12),
    justifyContent: 'center',
  },
  avatarItem: {
    width: moderateScale(72),
    height: moderateScale(72),
    borderRadius: moderateScale(36),
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: moderateScale(2),
    borderColor: 'transparent',
  },
  avatarItemSelected: {
    borderColor: COLORS.cyan,
  },
  avatarLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(26),
    color: COLORS.dark,
  },
  skipRow: {
    alignItems: 'center',
    marginTop: verticalScale(12),
  },
  skipText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
});
