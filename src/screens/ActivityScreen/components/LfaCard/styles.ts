import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { ekranStili } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';

export const useStyles = ekranStili(r => ({
  container: {
    height: verticalScale(104),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    marginHorizontal: horizontalScale(16),
    backgroundColor: r('kart', K.h00917D),
    borderRadius: moderateScale(14),
  },
  baslikSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(6),
  },
  leftColumn: {
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: r('metin', K.white),
    marginBottom: verticalScale(4), // Little spacing between title and desc
  },
  description: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: r('soluk', K.white60), // white60
    maxWidth: horizontalScale(135), // Prevent text from hitting the right component if too long
  },
}));
