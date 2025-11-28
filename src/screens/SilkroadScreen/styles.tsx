import { StyleSheet } from 'react-native';
import { horizontalScale } from '../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  screenBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
    backgroundColor: 'transparent',
  },
});
