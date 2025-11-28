import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';

export default StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  fixedHeader: {
    paddingTop: verticalScale(12),
    paddingBottom: verticalScale(8),
  },
  tradesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
