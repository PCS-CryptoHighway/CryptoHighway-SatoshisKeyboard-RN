import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  screen: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  listContainer: {
    flex: 1,
  },
  listHeader: {
    paddingBottom: verticalScale(4),
  },
  actionContainer: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  actionButton: {
    flex: 1,
    height: verticalScale(48),
  },
  actionButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(16),
  },
  tradesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
