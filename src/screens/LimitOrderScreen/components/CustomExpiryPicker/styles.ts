import { StyleSheet } from 'react-native';
import { verticalScale } from '../../../../utils/metrics';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: verticalScale(16),
  },
});

export default styles;
