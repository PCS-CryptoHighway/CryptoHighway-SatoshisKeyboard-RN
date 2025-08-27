import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(20),
  },
  logo: {
    marginTop: verticalScale(127),
  },
});
