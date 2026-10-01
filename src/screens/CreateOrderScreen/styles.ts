import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    backgroundColor: r('zemin', K.black2),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(16),
    paddingHorizontal: horizontalScale(16),
    height: verticalScale(52),
  },
  headerTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: r('metin', K.white),
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(24),
    gap: verticalScale(12),
  },
  footer: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(24),
    paddingTop: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: r('cizgi', K.white10),
  },
  submitButton: {
    height: verticalScale(52),
    borderRadius: moderateScale(14),
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: r('metin', K.white),
  },
}));

export default useStyles;
