import { StyleSheet, Dimensions } from 'react-native';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

const { width, height } = Dimensions.get('window');

export default StyleSheet.create({
  container: {
    flex: 1,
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
  titleText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(24),
    color: COLORS.white,
    textAlign: 'center',
  },
  descriptionText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    color: COLORS.white80,
    textAlign: 'center',
    marginTop: verticalScale(8),
    lineHeight: moderateScale(20),
  },
  buttonContainer: {
    width: '100%',
    marginTop: verticalScale(32),
  },
  buttonStyle: {
    height: verticalScale(52),
  },
  buttonTextStyle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(16),
  },
});
