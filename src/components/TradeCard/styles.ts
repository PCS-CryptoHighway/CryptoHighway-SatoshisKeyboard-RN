import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

export default StyleSheet.create({
  container: {
    borderRadius: moderateScale(2),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(6),
  },
  headerLeft: {
    width: '33.33%',
    alignItems: 'flex-start',
  },
  headerText: {
    fontSize: moderateScale(14),
    fontFamily: 'DMSans-Bold',
  },
  headerCenter: {
    width: '33.33%',
    alignItems: 'center',
  },
  headerRight: {
    width: '33.33%',
    alignItems: 'flex-end',
  },
  bodyContainer: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(6),
  },
  bodyText: {
    fontSize: moderateScale(12),
    fontFamily: 'DMSans-Medium',
  },
});
