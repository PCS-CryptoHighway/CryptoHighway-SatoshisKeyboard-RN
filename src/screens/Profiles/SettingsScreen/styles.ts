import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    marginBottom: verticalScale(8),
  },
});
