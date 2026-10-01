import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { ekranStili } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

export const ITEM_HEIGHT = 20;

const useStyles = ekranStili(r => ({
  container: {
    width: 56,
    height: 88,
    borderRadius: moderateScale(12),
    backgroundColor: r('girdi', K.dropdownBg),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(14),
    overflow: 'hidden',
  },
  wheelContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  itemText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Medium',
    color: r('soluk', K.white60),
  },
  itemTextSelected: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Medium',
    color: r('metin', K.white),
  },
  labelText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    color: r('soluk', K.white60),
    textAlign: 'center',
    marginTop: verticalScale(8),
  },
}));

export default useStyles;
