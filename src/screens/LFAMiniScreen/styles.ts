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
    backgroundColor: '#031822',
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
  heroCard: {
    backgroundColor: '#00917D',
    borderRadius: moderateScale(20),
    padding: moderateScale(24),
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  heroTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(28),
    color: COLORS.white,
    marginBottom: verticalScale(8),
  },
  heroSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: '#FFFFFF99',
    textAlign: 'center',
    marginBottom: verticalScale(20),
  },
  comboDisplay: {
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  comboLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: '#FFFFFF80',
    letterSpacing: 2,
  },
  comboValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(48),
    color: COLORS.white,
  },
  comboSuffix: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: '#00FFD1',
  },
  lfaContainer: {
    marginTop: verticalScale(8),
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: verticalScale(24),
  },
  statCard: {
    backgroundColor: '#00000033',
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    alignItems: 'center',
    flex: 1,
    marginHorizontal: horizontalScale(4),
  },
  statLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: COLORS.white40,
    letterSpacing: 1,
    marginBottom: verticalScale(4),
  },
  statValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: COLORS.white,
  },
  infoSection: {
    marginTop: verticalScale(16),
  },
  infoTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: COLORS.white,
    marginBottom: verticalScale(12),
  },
  infoCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginBottom: verticalScale(12),
  },
  infoCardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: '#00FFD1',
    marginBottom: verticalScale(6),
  },
  infoCardText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white60,
    lineHeight: moderateScale(20),
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.white5,
    marginVertical: verticalScale(20),
  },
});
