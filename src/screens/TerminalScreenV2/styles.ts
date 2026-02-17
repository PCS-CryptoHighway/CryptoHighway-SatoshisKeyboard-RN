import { StyleSheet } from 'react-native';
import { horizontalScale } from '../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
});
