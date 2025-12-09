import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale } from '../../utils/metrics';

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
    bottom: verticalScale(10), // Alt boşluk
    right: horizontalScale(10), // Sağ boşluk
    zIndex: 999, // Diğer öğelerin üstünde kalsın
  },
});
