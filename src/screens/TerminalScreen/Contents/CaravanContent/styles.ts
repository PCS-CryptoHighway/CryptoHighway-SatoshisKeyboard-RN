import { horizontalScale, moderateScale, verticalScale } from '../../../../utils/metrics';
import { ekranStili } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
  screen: {
    flex: 1,
    backgroundColor: r('zemin', K.black2),
  },
  tabBarContainer: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(3),
    paddingTop: verticalScale(3),
  },
  /* Top-up cards — centered row */
  cardsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    gap: moderateScale(8),
  },
  /* Market list */
  marketListContent: {
    paddingBottom: verticalScale(24),
  },
  filterSection: {
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(8),
  },
  /* Shared */
  emptyContainer: {
    paddingVertical: verticalScale(24),
    alignItems: 'center',
    gap: verticalScale(8),
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('solukIkincil', K.textMutedDark5),
    textAlign: 'center',
  },
  loadingContainer: {
    paddingVertical: verticalScale(24),
    alignItems: 'center',
  },
  iapNotReadyBanner: {
    marginHorizontal: moderateScale(16),
    marginBottom: verticalScale(10),
    paddingHorizontal: moderateScale(12),
    paddingVertical: verticalScale(8),
    backgroundColor: r('amber', K.secondary + '1A', 0.1),
    borderRadius: moderateScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  iapNotReadyText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('amber', K.secondary),
    flex: 1,
  },
  sectionLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: r('soluk', K.textMutedDark5),
    marginBottom: verticalScale(8),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 0.5,
  },
}));

export default useStyles;
