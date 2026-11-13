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
    fontFamily: 'Inter-Bold',
  },
  headerCenter: {
    width: '33.33%',
    alignItems: 'center',
  },
  headerRight: {
    width: '33.33%',
    alignItems: 'flex-end',
  },
  /** X165 · K3: bayat PnL'in yaş satırı («son görülen · N sn»). */
  yasText: {
    fontSize: moderateScale(10),
    fontFamily: 'Inter-Medium',
  },
  bodyContainer: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(6),
  },
  bodyText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
  },
});
