import { StyleSheet } from 'react-native';
import { TYPOGRAPHY } from '../../theme/typography';

export default StyleSheet.create({
  mainContainer: {
    flex: 1,
    width: '100%',
  },
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.title,
  },
});
