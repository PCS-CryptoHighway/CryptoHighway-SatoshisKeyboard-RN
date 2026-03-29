import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';

export default StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(16),
    backgroundColor: '#031822',
  },
  pickerContainer: {
    flexDirection: 'row',
    gap: horizontalScale(12),
  },
  pickerContent: {
    flex: 1,
  },
  pickerButton: {
    height: verticalScale(44),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    borderRadius: moderateScale(12),
    backgroundColor: '#00000033',
  },
  pickerText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.white,
  },
  dropdownOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  dropdownContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    marginTop: verticalScale(4),
    zIndex: 11,
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(20),
    paddingVertical: verticalScale(4),
  },
  optionItem: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
  },
  optionItemBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.white5,
  },
  optionText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(15),
    color: COLORS.white,
  },
  optionTextSelected: {
    color: COLORS.cyan,
  },
  flowIconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    width: horizontalScale(42),
    borderBottomWidth: verticalScale(1),
  },
});
