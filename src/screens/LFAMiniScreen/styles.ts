import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

export const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    backgroundColor: r('zemin', K.black2),
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
  heroCard: {
    backgroundColor: r('kart', K.h00917D),
    borderRadius: moderateScale(20),
    padding: moderateScale(24),
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  heroTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(28),
    color: r('metin', K.white),
    marginBottom: verticalScale(8),
  },
  heroSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: r('soluk', K.white60),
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
    color: r('soluk', K.hFFFFFF80),
    letterSpacing: 2,
  },
  comboValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(48),
    color: r('metin', K.white),
  },
  comboSuffix: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: r('kimlik', K.h00FFD1),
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
    backgroundColor: r('kart', K.black20),
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    alignItems: 'center',
    flex: 1,
    marginHorizontal: horizontalScale(4),
  },
  statLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: r('solukIkincil', K.white40),
    letterSpacing: 1,
    marginBottom: verticalScale(4),
  },
  statValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: r('metin', K.white),
  },
  infoSection: {
    marginTop: verticalScale(16),
  },
  infoTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: r('metin', K.white),
    marginBottom: verticalScale(12),
  },
  infoCard: {
    backgroundColor: r('kart', K.cardBg),
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginBottom: verticalScale(12),
  },
  infoCardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: r('kimlik', K.h00FFD1),
    marginBottom: verticalScale(6),
  },
  infoCardText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('soluk', K.white60),
    lineHeight: moderateScale(20),
  },
  divider: {
    height: 1,
    backgroundColor: r('cizgi', K.white5),
    marginVertical: verticalScale(20),
  },
}));
