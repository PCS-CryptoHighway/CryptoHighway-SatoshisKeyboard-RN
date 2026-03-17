import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  tabBarContainer: {
    paddingHorizontal: moderateScale(16),
  },
  listContent: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(24),
  },
  emptyContainer: {
    paddingVertical: verticalScale(40),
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
    paddingVertical: verticalScale(40),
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
