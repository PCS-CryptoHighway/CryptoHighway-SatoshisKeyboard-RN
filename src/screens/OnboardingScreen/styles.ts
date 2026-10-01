import { Dimensions } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
  },
  pageList: {
    flex: 1,
  },
  page: {
    width: SCREEN_WIDTH,
  },
  image: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.5,
  },
  textContent: {
    paddingHorizontal: horizontalScale(16),
    marginTop: verticalScale(24),
  },
  title: {
    textAlign: 'center',
  },
  description: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('metinYumusak', K.white80),
    textAlign: 'center',
    marginTop: verticalScale(12),
    lineHeight: moderateScale(18),
  },
  bottomSection: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(24),
    gap: moderateScale(8),
  },
  dot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: r('girdi', K.white20),
  },
  dotActive: {
    width: moderateScale(16),
    backgroundColor: r('vurgu', K.white),
  },
  buttonGap: {
    height: verticalScale(12),
  },
}));

export default useStyles;
