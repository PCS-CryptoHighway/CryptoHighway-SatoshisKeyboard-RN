import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export default StyleSheet.create({
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: horizontalScale(8),
  },
  timeItem: {
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(4),
  },
  timeLabel: {
    fontSize: moderateScale(11),
    fontFamily: 'DMSans-Medium',
    color: COLORS.textMutedDark2,
  },
  selected: {
    color: COLORS.white,
    fontFamily: 'DMSans-SemiBold',
  },
  coinListContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coinList: {
    columnGap: horizontalScale(8),
    paddingHorizontal: horizontalScale(4),
  },
  coinListHeader: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coinItem: {
    width: horizontalScale(56),
    height: verticalScale(32),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.black,
  },
  coinItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coinSymbol: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Regular',
    color: COLORS.white,
  },
  coinSymbolSelected: {
    color: COLORS.white,
    fontFamily: 'DMSans-SemiBold',
  },
  coinPricePlaceholder: {
    marginTop: verticalScale(4),
    fontSize: moderateScale(8),
    fontFamily: 'DMSans-Regular',
    color: COLORS.white,
  },
  favoriteStandaloneButton: {
    padding: moderateScale(8),
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButtonWrapper: {
    padding: horizontalScale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartContainer: {
    height: verticalScale(220),
    width: horizontalScale(360),
    backgroundColor: COLORS.surfaceDark2,
    borderRadius: moderateScale(4),
  },
});
