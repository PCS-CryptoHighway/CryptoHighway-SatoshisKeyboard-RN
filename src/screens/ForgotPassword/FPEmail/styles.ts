import { StyleSheet } from 'react-native';
import { moderateScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export default StyleSheet.create({
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
  footerLink: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: COLORS.white60,
  },
});
