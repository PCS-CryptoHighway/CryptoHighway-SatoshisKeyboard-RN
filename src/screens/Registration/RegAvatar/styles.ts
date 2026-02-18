import { StyleSheet } from 'react-native';
import { horizontalScale, moderateScale, verticalScale } from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export default StyleSheet.create({
  // Preview section
  previewSection: {
    alignItems: 'center',
    marginTop: verticalScale(24),
  },
  previewRing: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    borderWidth: 3,
    borderColor: COLORS.cyan,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 3,
  },
  previewAvatar: {
    width: moderateScale(108),
    height: moderateScale(108),
    borderRadius: moderateScale(54),
  },
  previewName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: COLORS.white,
    marginTop: verticalScale(12),
  },
  previewUsername: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: COLORS.white40,
    marginTop: verticalScale(2),
  },

  // Filter bar
  filterBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.black20,
    borderRadius: moderateScale(12),
    padding: moderateScale(4),
    marginTop: verticalScale(24),
  },
  filterItem: {
    flex: 1,
    borderRadius: moderateScale(10),
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(32),
  },
  filterItemActive: {
    backgroundColor: COLORS.cyan10,
  },
  filterText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: COLORS.white60,
  },
  filterTextActive: {
    fontFamily: 'Inter-SemiBold',
    color: COLORS.cyan,
  },

  // Avatar grid
  avatarGrid: {
    marginTop: verticalScale(20),
  },
  avatarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  avatarItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRing: {
    borderRadius: moderateScale(45),
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
  },
  avatarRingSelected: {
    borderColor: COLORS.cyan,
  },
  avatarImage: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: COLORS.white5,
  },
  checkBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },

  // Skip
  skipText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.white40,
  },
});
