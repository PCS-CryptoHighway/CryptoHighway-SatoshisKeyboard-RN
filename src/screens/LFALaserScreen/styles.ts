import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050A12',
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
  gameArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: verticalScale(350),
    position: 'relative',
  },
  controlArea: {
    paddingHorizontal: horizontalScale(16),
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.white5,
    marginVertical: verticalScale(20),
    marginHorizontal: horizontalScale(16),
  },
  infoSection: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
  infoTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: COLORS.white,
    marginBottom: verticalScale(12),
  },
  infoCard: {
    backgroundColor: '#0A1628',
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: 'rgba(0, 255, 255, 0.1)',
  },
  infoCardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: '#00FFFF',
    marginBottom: verticalScale(6),
  },
  infoCardText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.6)',
    lineHeight: moderateScale(20),
  },
  laserListTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: '#00FFFF',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(6),
  },
  laserRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(4),
  },
  laserName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.white,
  },
  laserDetail: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.white40,
  },
});
