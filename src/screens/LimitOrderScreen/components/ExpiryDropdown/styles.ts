import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { ekranStili } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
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
    backgroundColor: r('kart', K.dropdownBg),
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
    color: r('metin', K.white),
  },
  menuItemTextSelected: {
    color: r('vurgu', K.cyan),
  },
}));

export default useStyles;
