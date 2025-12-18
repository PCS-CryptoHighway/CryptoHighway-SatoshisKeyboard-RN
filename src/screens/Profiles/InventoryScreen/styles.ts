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
  subHeader: {
    paddingLeft: horizontalScale(16),
  },
  backHeader: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(16),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(40),
  },
  emptyIcon: {
    width: moderateScale(64),
    height: moderateScale(64),
    marginBottom: verticalScale(24),
    resizeMode: 'contain',
  },
  emptyTitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginBottom: verticalScale(16),
  },
  emptySubtitle: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: moderateScale(22),
  },
  listContent: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(16),
    flexGrow: 1,
  },
  footerContainer: {
    paddingVertical: verticalScale(20),
  },
});
