import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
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
    fontFamily: 'Inter-Medium',
    color: r('soluk', K.textMutedDark2),
  },
  selected: {
    color: r('metin', K.white),
    fontFamily: 'Inter-SemiBold',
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
    backgroundColor: r('girdi', K.black),
  },
  coinItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coinSymbol: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: r('metin', K.white),
  },
  coinSymbolSelected: {
    color: r('metin', K.white),
    fontFamily: 'Inter-SemiBold',
  },
  coinPricePlaceholder: {
    marginTop: verticalScale(4),
    fontSize: moderateScale(8),
    fontFamily: 'Inter-Regular',
    color: r('metin', K.white),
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
    backgroundColor: r('derinlik', K.surfaceDark2),
    borderRadius: moderateScale(4),
  },
}));

export default useStyles;
