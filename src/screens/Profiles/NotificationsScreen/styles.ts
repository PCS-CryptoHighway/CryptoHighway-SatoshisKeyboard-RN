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
    marginTop: verticalScale(12),
    marginBottom: verticalScale(4),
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
    paddingVertical: verticalScale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1, // Boşken ortalaması için
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(32),
  },
  emptyTitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  emptySubtitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
    textAlign: 'center',
    marginTop: verticalScale(4),
  },
  notificationsList: {
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
  },
});
