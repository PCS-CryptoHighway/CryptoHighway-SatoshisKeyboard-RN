import { StyleSheet } from 'react-native';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export default StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: -horizontalScale(16),
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  content: {
    flex: 1,
    overflow: 'visible',
  },
  titleText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(28),
    color: COLORS.white,
    textAlign: 'center',
  },
  descriptionText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    color: COLORS.white60,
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
