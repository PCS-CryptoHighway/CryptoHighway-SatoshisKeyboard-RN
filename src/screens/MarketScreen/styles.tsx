import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  listContainer: {
    flex: 1,
  },
  listHeader: {
    paddingBottom: verticalScale(4),
  },
  actionContainer: {
    paddingBottom: verticalScale(8),
  },
  tradesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
