import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#031822',
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(40),
  },
  // Badge Hero
  badgeHero: {
    alignItems: 'center',
    paddingVertical: verticalScale(24),
  },
  badgeCircle: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  badgeCircleActive: {
    backgroundColor: 'rgba(255, 215, 0, 0.15)',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  badgeCircleLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 2,
    borderColor: COLORS.white10,
  },
  badgeEmoji: {
    fontSize: moderateScale(42),
  },
  badgeTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: COLORS.white,
    marginBottom: verticalScale(4),
  },
  badgeSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white40,
    textAlign: 'center',
  },
  badgeMultiplier: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: '#FFD700',
    marginTop: verticalScale(8),
  },
  // Progress
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: horizontalScale(6),
    marginTop: verticalScale(12),
  },
  progressDot: {
    width: moderateScale(10),
    height: moderateScale(10),
    borderRadius: moderateScale(5),
  },
  progressDotFilled: {
    backgroundColor: '#FFD700',
  },
  progressDotEmpty: {
    backgroundColor: COLORS.white10,
  },
  progressText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: COLORS.white60,
    marginLeft: horizontalScale(4),
  },
  // Slots
  slotsSection: {
    marginTop: verticalScale(24),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
    color: COLORS.white,
    marginBottom: verticalScale(12),
  },
  slotsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  slotCard: {
    flex: 1,
    height: verticalScale(100),
    borderRadius: moderateScale(14),
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(8),
  },
  slotCardEquipped: {
    backgroundColor: 'rgba(255, 215, 0, 0.08)',
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  slotCardEmpty: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderColor: COLORS.white10,
    borderStyle: 'dashed',
  },
  slotImage: {
    width: moderateScale(36),
    height: moderateScale(36),
    resizeMode: 'contain',
    marginBottom: verticalScale(6),
  },
  slotEmoji: {
    fontSize: moderateScale(28),
    marginBottom: verticalScale(6),
  },
  slotName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(11),
    color: COLORS.white,
    textAlign: 'center',
  },
  slotLevel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: '#FFD700',
  },
  slotEmpty: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: COLORS.white40,
    textAlign: 'center',
  },
  // Item list
  itemsSection: {
    marginTop: verticalScale(24),
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: moderateScale(12),
    padding: moderateScale(14),
    marginBottom: verticalScale(8),
  },
  itemImage: {
    width: moderateScale(40),
    height: moderateScale(40),
    resizeMode: 'contain',
    marginRight: horizontalScale(12),
  },
  itemEmoji: {
    fontSize: moderateScale(24),
    marginRight: horizontalScale(12),
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: COLORS.white,
  },
  itemDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: COLORS.white40,
    marginTop: verticalScale(2),
  },
  actionBtn: {
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(8),
    borderWidth: 1,
  },
  equipBtn: {
    backgroundColor: 'rgba(255, 215, 0, 0.12)',
    borderColor: '#FFD700',
  },
  unequipBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: COLORS.white10,
  },
  actionBtnText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
  },
  equipBtnText: {
    color: '#FFD700',
  },
  unequipBtnText: {
    color: COLORS.white60,
  },
  notOwnedText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: COLORS.white20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(60),
  },
  loadingText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.white40,
  },
});
