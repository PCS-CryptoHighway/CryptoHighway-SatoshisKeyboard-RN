import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';
import { COLORS } from '../../../../theme/colors';

export const styles = StyleSheet.create({
  container: {
    height: verticalScale(104),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    marginHorizontal: horizontalScale(16),
    backgroundColor: '#00917D',
    borderRadius: moderateScale(14),
  },
  leftColumn: {
    justifyContent: 'center',
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: COLORS.white,
    marginBottom: verticalScale(4), // Little spacing between title and desc
  },
  description: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: '#FFFFFF99', // white60
    maxWidth: horizontalScale(135), // Prevent text from hitting the right component if too long
  },
});
