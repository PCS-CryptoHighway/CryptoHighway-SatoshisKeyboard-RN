import { Dimensions, StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';

const { width } = Dimensions.get('window');

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
  },
  floatingButtonContainer: {
    position: 'absolute',
    bottom: verticalScale(20),
    right: width / 2 - horizontalScale(160) / 2,
    zIndex: 999,
  },
});
