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
  profileCard: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(8),
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
  },
  username: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
    marginLeft: horizontalScale(12),
  },
  itemsContainer: {
    marginTop: verticalScale(27),
  },
});
