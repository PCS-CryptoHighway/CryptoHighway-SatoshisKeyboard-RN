import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';

export const ITEM_HEIGHT = 20;

const styles = StyleSheet.create({
  container: {
    width: 56,
    height: 88,
    borderRadius: moderateScale(12),
    backgroundColor: COLORS.dropdownBg,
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
    color: COLORS.white60,
  },
  itemTextSelected: {
    fontSize: moderateScale(15),
    fontFamily: 'Inter-Medium',
    color: COLORS.white,
  },
  labelText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    color: COLORS.white60,
    textAlign: 'center',
    marginTop: verticalScale(8),
  },
});

export default styles;
