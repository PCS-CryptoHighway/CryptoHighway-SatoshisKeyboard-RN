import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
  container: {},
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  coinColumn: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: horizontalScale(8),
  },
  coinSymbol: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
  },
  priceText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(16),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(8),
    alignItems: 'center',
  },
  sectionLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 0.5,
  },
  sectionValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    borderRadius: moderateScale(16),
    padding: horizontalScale(14),
  },
  cardLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    marginBottom: verticalScale(8),
  },
  cardInput: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    marginBottom: verticalScale(12),
  },
  segmented: {
    flexDirection: 'row',
    columnGap: horizontalScale(8),
  },
  segmentButton: {
    flex: 1,
    borderRadius: moderateScale(30),
    paddingVertical: verticalScale(6),
    alignItems: 'center',
    borderWidth: 1,
  },
  segmentText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
  amountValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    marginBottom: verticalScale(4),
  },
  balanceText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    marginBottom: verticalScale(12),
  },
  actionBar: {
    flexDirection: 'row',
    width: '100%',
    height: verticalScale(34),
    borderRadius: moderateScale(8),
    overflow: 'hidden',
  },
  actionButton: {
    flex: 1,
    height: '100%',
    paddingHorizontal: horizontalScale(12),
  },
  alignLeft: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  alignRight: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  actionButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    paddingHorizontal: horizontalScale(1),
    color: r('vurguUstu', K.black2),
  },
  actionTextWrapper: {
    paddingHorizontal: horizontalScale(14),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
}));

export default useStyles;
