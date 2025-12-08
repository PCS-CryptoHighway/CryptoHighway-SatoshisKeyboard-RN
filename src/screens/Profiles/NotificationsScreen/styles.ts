import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

export default StyleSheet.create({
  container: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    marginTop: verticalScale(12),
  },
  headerTitle: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(20),
    flexShrink: 1,
  },
  markAllText: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(12),
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: verticalScale(12),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: verticalScale(16),
    paddingHorizontal: horizontalScale(32),
  },
  emptyTitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
  emptySubtitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
    textAlign: 'center',
    marginTop: verticalScale(4),
  },
  notificationsList: {
    paddingTop: verticalScale(16),
    paddingBottom: verticalScale(32), // tab bar altında kalmasın
  },
});
