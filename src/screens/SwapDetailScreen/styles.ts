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
    paddingHorizontal: horizontalScale(16),
    backgroundColor: r('zemin', K.surface2Active),
  },
  topSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrapper: {
    height: horizontalScale(90),
    width: horizontalScale(100),
  },
  backImage: {
    height: horizontalScale(64),
    width: horizontalScale(64),
    borderRadius: horizontalScale(32),
    position: 'absolute',
    left: 0,
    top: 0,
    zIndex: 0,
  },
  frontImageOuter: {
    height: horizontalScale(64),
    width: horizontalScale(64),
    position: 'absolute',
    right: 0,
    bottom: 0,
    zIndex: 1,
    borderRadius: horizontalScale(32),
    borderWidth: horizontalScale(4),
    borderColor: r('zemin', K.surface2Active),
    justifyContent: 'center',
    alignItems: 'center',
  },
  frontImage: {
    height: '100%',
    width: '100%',
    borderRadius: horizontalScale(32),
  },
  directionText: {
    color: r('metin', K.white),
    fontSize: moderateScale(24),
    fontFamily: 'Inter-Bold',
  },
  detailsCard: {
    backgroundColor: r('kart', K.white5),
    borderRadius: horizontalScale(16),
    padding: horizontalScale(16),
    gap: verticalScale(24),
    marginBottom: verticalScale(16),
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    color: r('soluk', K.white60),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  detailValue: {
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  dismissButton: {
    marginBottom: verticalScale(16),
  },
}));
