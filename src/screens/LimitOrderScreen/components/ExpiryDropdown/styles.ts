import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  container: {
    position: 'absolute',
    top: '100%',
    left: horizontalScale(16),
    marginTop: verticalScale(4),
    zIndex: 11,
    width: 128,
    backgroundColor: COLORS.dropdownBg,
    borderRadius: moderateScale(20),
    paddingVertical: verticalScale(4),
  },
  menuItem: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
  },
  menuItemText: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Medium',
    color: COLORS.white,
  },
  menuItemTextSelected: {
    color: COLORS.cyan,
  },
});

export default styles;
