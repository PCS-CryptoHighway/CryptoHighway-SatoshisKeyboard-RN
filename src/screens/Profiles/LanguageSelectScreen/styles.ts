import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../../utils/metrics';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(16),
  },
});

export default styles;
