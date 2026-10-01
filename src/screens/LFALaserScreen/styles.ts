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
    backgroundColor: r('zemin', K.h050A12),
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
    backgroundColor: r('cizgi', K.white5),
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
    color: r('metin', K.white),
    marginBottom: verticalScale(12),
  },
  infoCard: {
    backgroundColor: r('kart', K.h0A1628),
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: r('cizgi', K.a00FFFF_10),
  },
  infoCardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: r('kimlik', K.h00FFFF),
    marginBottom: verticalScale(6),
  },
  infoCardText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('soluk', K.aFFFFFF_60),
    lineHeight: moderateScale(20),
  },
  laserListTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: r('kimlik', K.h00FFFF),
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
    color: r('metin', K.white),
  },
  laserDetail: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: r('solukIkincil', K.white40),
  },
}));
