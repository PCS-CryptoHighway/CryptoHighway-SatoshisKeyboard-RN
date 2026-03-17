import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black2,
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
    color: COLORS.white,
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
    borderTopColor: COLORS.white10,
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
    color: COLORS.white,
  },
});
