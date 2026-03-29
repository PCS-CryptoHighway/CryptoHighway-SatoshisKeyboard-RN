import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#031822',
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
    color: COLORS.textMutedDark5,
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
    backgroundColor: `${COLORS.secondary}1A`,
    borderRadius: moderateScale(10),
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8),
  },
  iapNotReadyText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: COLORS.secondary,
    flex: 1,
  },
  sectionLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: COLORS.textMutedDark5,
    marginBottom: verticalScale(8),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default styles;
