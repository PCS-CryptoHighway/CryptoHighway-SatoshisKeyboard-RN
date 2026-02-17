import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { COLORS } from '../../../theme/colors';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black2,
    paddingHorizontal: horizontalScale(20),
    paddingTop: verticalScale(8),
    paddingBottom: verticalScale(20),
    overflow: 'hidden',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(60),
    backgroundColor: COLORS.black2,
  },
  loadingText: {
    marginTop: verticalScale(12),
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.textMutedDark,
  },

  // Glow Background
  glowContainer: {
    position: 'absolute',
    top: -80,
    left: -50,
    right: -50,
    height: 300,
    zIndex: -1,
  },
  glowGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 150,
  },

  // Hero Section
  heroSection: {
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  crownContainer: {
    marginBottom: verticalScale(8),
  },
  heroTitle: {
    fontFamily: 'Inter-Black',
    fontSize: moderateScale(32),
    letterSpacing: 4,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: COLORS.textMutedDark,
    marginTop: verticalScale(6),
    textAlign: 'center',
  },
  sparkleRow: {
    flexDirection: 'row',
    gap: horizontalScale(12),
    marginTop: verticalScale(10),
  },

  // Features Section
  featuresSection: {
    marginBottom: verticalScale(16),
    gap: verticalScale(10),
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A1A20',
    borderRadius: moderateScale(14),
    padding: moderateScale(12),
    borderWidth: 1,
    borderColor: '#1A3A40',
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#0D2530',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureTextContainer: {
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  featureTitle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: COLORS.white,
  },
  featureDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: COLORS.textMutedDark,
    marginTop: verticalScale(2),
  },
  featureCheck: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#00E6CF20',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Price Card
  priceCard: {
    marginBottom: verticalScale(16),
    borderRadius: moderateScale(18),
    overflow: 'hidden',
  },
  priceCardGradient: {
    padding: 2,
    borderRadius: moderateScale(18),
  },
  priceCardInner: {
    backgroundColor: '#051520',
    borderRadius: moderateScale(16),
    padding: moderateScale(18),
    position: 'relative',
  },
  activeBadge: {
    position: 'absolute',
    top: moderateScale(14),
    right: moderateScale(14),
    backgroundColor: COLORS.success,
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(16),
  },
  activeBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(9),
    color: '#000',
    letterSpacing: 1,
  },
  priceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  planName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: COLORS.white,
  },
  durationBadge: {
    marginLeft: horizontalScale(10),
    backgroundColor: '#00E6CF30',
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
    borderRadius: moderateScale(6),
  },
  durationText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(9),
    color: COLORS.primaryActive,
    letterSpacing: 0.5,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceAmount: {
    fontFamily: 'Inter-Black',
    fontSize: moderateScale(36),
    color: COLORS.white,
  },
  pricePeriod: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.textMutedDark,
    marginLeft: horizontalScale(4),
  },
  planDescription: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.textMutedDark,
    marginTop: verticalScale(8),
    lineHeight: moderateScale(18),
  },

  // CTA Button
  ctaContainer: {
    marginBottom: verticalScale(12),
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    elevation: 8,
  },
  ctaButton: {
    borderRadius: moderateScale(14),
    overflow: 'hidden',
  },
  ctaButtonDisabled: {
    opacity: 0.8,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(16),
    gap: horizontalScale(10),
  },
  ctaText: {
    fontFamily: 'Inter-Black',
    fontSize: moderateScale(17),
    color: '#000',
    letterSpacing: 0.5,
  },
  ctaTextActive: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
    color: '#000',
  },
  ctaTextDisabled: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
    color: COLORS.textMutedDark2,
  },

  // Trust Section
  trustSection: {
    alignItems: 'center',
  },
  trustText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: COLORS.textMutedDark2,
    textAlign: 'center',
  },
});

