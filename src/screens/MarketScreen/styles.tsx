import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';

export default StyleSheet.create({
  screen: {
    flex: 1,
  },
  fixedHeader: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(8),
  },
  scroll: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(24),
  },
  tradesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stickyHeaderWrapper: {
    marginHorizontal: -horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(4),
  },
  filterSticky: {
    marginHorizontal: -horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
  },
});
