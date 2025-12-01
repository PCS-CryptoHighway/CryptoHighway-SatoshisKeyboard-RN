import { StyleSheet } from 'react-native';
import { moderateScale, verticalScale } from '../../../utils/metrics';

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: verticalScale(24),
  },
  errorText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
  },
  retryButton: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  emptyText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
  },
});

export default styles;
