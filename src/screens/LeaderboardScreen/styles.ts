import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  pickerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
  },
  pickerContent: {
    position: 'relative',
    width: horizontalScale(155),
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: horizontalScale(8),
    paddingVertical: verticalScale(8),
    paddingHorizontal: horizontalScale(12),
    borderRadius: moderateScale(6),
    width: horizontalScale(155),
  },
  pickerText: {
    flex: 1,
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
  },
  dropdownContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: 0,
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
    borderBottomLeftRadius: moderateScale(6),
    borderBottomRightRadius: moderateScale(6),
    overflow: 'hidden',
    zIndex: 1000,
  },
  optionItem: {
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(12),
  },
  optionText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  optionDivider: {
    height: verticalScale(1),
    marginHorizontal: horizontalScale(12),
  },
  flowIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: horizontalScale(42),
    borderBottomWidth: verticalScale(1),
  },
});
