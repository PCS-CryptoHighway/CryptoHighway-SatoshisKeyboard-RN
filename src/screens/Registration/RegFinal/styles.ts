import { Dimensions } from 'react-native';
import { moderateScale, verticalScale, horizontalScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const { width, height } = Dimensions.get('window');

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    paddingBottom: verticalScale(16),
  },
  backgroundImage: {
    position: 'absolute',
    width,
    height,
    resizeMode: 'cover',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
  },
  logoContainer: {
    position: 'absolute',
    top: verticalScale(20),
    alignSelf: 'center',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(24),
  },
  avatarImage: {
    width: moderateScale(128),
    height: moderateScale(128),
    borderRadius: 100,
  },
  titleText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(24),
    color: r('metin', K.white),
    textAlign: 'center',
  },
  welcomeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(32),
    color: r('metin', K.white),
    textAlign: 'center',
    marginTop: verticalScale(4),
  },
  subtitleText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    color: r('metinYumusak', K.white80),
    textAlign: 'center',
    marginTop: verticalScale(8),
    lineHeight: moderateScale(20),
  },
  buttonContainer: {
    width: '100%',
    marginTop: verticalScale(32),
  },
  footerText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white40),
    textAlign: 'center',
    lineHeight: moderateScale(16),
    marginTop: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
  },
  footerBold: {
    fontFamily: 'Inter-Bold',
    color: r('soluk', K.white60),
  },
}));

export default useStyles;
