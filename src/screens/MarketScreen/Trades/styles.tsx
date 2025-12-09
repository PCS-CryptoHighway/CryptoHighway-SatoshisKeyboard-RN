import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

export default StyleSheet.create({
  filterContainer: {
    flexDirection: 'row',
  },
  filterItem: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(4),
  },
  filterText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  bullBearButton: {
    padding: moderateScale(4),
    alignItems: 'center',
    justifyContent: 'center',
  },
  bullBearText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(10),
    textAlign: 'center',
  },
  tradesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
