import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export const sharedStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(16),
  },
  subtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white40,
    marginLeft: moderateScale(20) + horizontalScale(16),
    marginTop: verticalScale(4),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(52),
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(16),
    paddingHorizontal: horizontalScale(16),
    gap: horizontalScale(10),
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputContainerFocused: {
    borderColor: COLORS.white,
  },
  inputContainerError: {
    borderWidth: 1,
    borderColor: COLORS.error,
    backgroundColor: COLORS.error10,
  },
  textInput: {
    flex: 1,
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(15),
    color: COLORS.white,
    height: '100%',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
    marginTop: verticalScale(12),
  },
  errorText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.error,
    flex: 1,
  },
  bottomContainer: {
    paddingHorizontal: horizontalScale(16),
  },
  infoCard: {
    borderWidth: 2,
    borderColor: COLORS.white5,
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    marginTop: verticalScale(16),
  },
  infoCardTitle: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
    marginBottom: verticalScale(8),
  },
  infoCardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: horizontalScale(8),
    marginTop: verticalScale(6),
  },
  infoCardNumber: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
    lineHeight: moderateScale(18),
  },
  infoCardText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
    lineHeight: moderateScale(18),
    flex: 1,
  },
});

