/**
 * Pro Screen Styles
 * Jupiter-inspired professional trading terminal theme
 */

import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

// ═══════════════════════════════════════════════════════════════════════════
// COLOR PALETTE - Jupiter-inspired dark theme
// ═══════════════════════════════════════════════════════════════════════════

export const PRO_COLORS = {
  // Backgrounds
  bgPrimary: '#0A0A0C',
  bgSecondary: '#101014',
  bgTertiary: '#16161A',
  bgCard: '#1C1C22',
  bgHover: '#222228',
  bgInput: '#0E0E12',

  // Accents
  accentPurple: '#8B5CF6',
  accentPurpleDim: 'rgba(139, 92, 246, 0.15)',
  accentBlue: '#3B82F6',
  accentBlueDim: 'rgba(59, 130, 246, 0.15)',
  accentCyan: '#06B6D4',

  // Trade colors
  buyGreen: '#00DC82',
  buyGreenDim: 'rgba(0, 220, 130, 0.12)',
  buyGreenGlow: 'rgba(0, 220, 130, 0.25)',
  sellRed: '#FF4757',
  sellRedDim: 'rgba(255, 71, 87, 0.12)',
  sellRedGlow: 'rgba(255, 71, 87, 0.25)',

  // Text
  textPrimary: '#FFFFFF',
  textSecondary: '#A1A1AA',
  textMuted: '#71717A',
  textDimmed: '#52525B',

  // Borders
  border: '#27272A',
  borderLight: '#3F3F46',
  borderAccent: 'rgba(139, 92, 246, 0.3)',

  // Status
  warning: '#FBBF24',
  error: '#EF4444',
  success: '#10B981',

  // Gradients (for LinearGradient components)
  gradientPurple: ['#8B5CF6', '#6366F1'],
  gradientGreen: ['#00DC82', '#10B981'],
  gradientRed: ['#FF4757', '#EF4444'],
};

// ═══════════════════════════════════════════════════════════════════════════
// TYPOGRAPHY
// ═══════════════════════════════════════════════════════════════════════════

export const PRO_FONTS = {
  // Monospace for numbers (prices, quantities)
  mono: 'JetBrainsMono-Regular',
  monoBold: 'JetBrainsMono-Bold',
  monoMedium: 'JetBrainsMono-Medium',

  // UI text
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semiBold: 'Inter-SemiBold',
  bold: 'Inter-Bold',
};

// ═══════════════════════════════════════════════════════════════════════════
// MAIN STYLES
// ═══════════════════════════════════════════════════════════════════════════

export const styles = StyleSheet.create({
  // ─────────────────────────────────────────────────────────────────────────
  // CONTAINER & LAYOUT
  // ─────────────────────────────────────────────────────────────────────────
  container: {
    flex: 1,
    backgroundColor: PRO_COLORS.bgPrimary,
  },
  scrollContent: {
    paddingBottom: verticalScale(32),
  },
  section: {
    marginTop: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  sectionTitle: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(14),
    color: PRO_COLORS.textSecondary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  // ─────────────────────────────────────────────────────────────────────────
  // PAIR HEADER
  // ─────────────────────────────────────────────────────────────────────────
  pairHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(12),
    backgroundColor: PRO_COLORS.bgSecondary,
    borderBottomWidth: 1,
    borderBottomColor: PRO_COLORS.border,
  },
  pairInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  pairIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: PRO_COLORS.bgCard,
  },
  pairIconPlaceholder: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: PRO_COLORS.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pairTextContainer: {
    marginLeft: horizontalScale(12),
    flex: 1,
  },
  pairName: {
    fontFamily: PRO_FONTS.bold,
    fontSize: moderateScale(18),
    color: PRO_COLORS.textPrimary,
  },
  pairQuote: {
    fontFamily: PRO_FONTS.medium,
    fontSize: moderateScale(13),
    color: PRO_COLORS.textMuted,
    marginTop: verticalScale(2),
  },
  pairSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    backgroundColor: PRO_COLORS.bgCard,
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: PRO_COLORS.border,
  },
  pairSelectorText: {
    fontFamily: PRO_FONTS.medium,
    fontSize: moderateScale(12),
    color: PRO_COLORS.textSecondary,
    marginRight: horizontalScale(4),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // LIVE TICKER
  // ─────────────────────────────────────────────────────────────────────────
  tickerContainer: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    backgroundColor: PRO_COLORS.bgSecondary,
  },
  tickerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  tickerPrice: {
    fontFamily: PRO_FONTS.monoBold,
    fontSize: moderateScale(32),
    color: PRO_COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  tickerPriceUp: {
    color: PRO_COLORS.buyGreen,
  },
  tickerPriceDown: {
    color: PRO_COLORS.sellRed,
  },
  tickerChange: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(6),
  },
  tickerChangeUp: {
    backgroundColor: PRO_COLORS.buyGreenDim,
  },
  tickerChangeDown: {
    backgroundColor: PRO_COLORS.sellRedDim,
  },
  tickerChangeText: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(14),
  },
  tickerChangeTextUp: {
    color: PRO_COLORS.buyGreen,
  },
  tickerChangeTextDown: {
    color: PRO_COLORS.sellRed,
  },
  tickerSubtext: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(12),
    color: PRO_COLORS.textMuted,
    marginTop: verticalScale(4),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // MARKET STATS GRID
  // ─────────────────────────────────────────────────────────────────────────
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(12),
    backgroundColor: PRO_COLORS.bgSecondary,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: PRO_COLORS.border,
    overflow: 'hidden',
  },
  statItem: {
    width: '33.33%',
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(12),
    borderRightWidth: 1,
    borderRightColor: PRO_COLORS.border,
    borderBottomWidth: 1,
    borderBottomColor: PRO_COLORS.border,
  },
  statItemLast: {
    borderRightWidth: 0,
  },
  statItemBottom: {
    borderBottomWidth: 0,
  },
  statLabel: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(10),
    color: PRO_COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: verticalScale(4),
  },
  statValue: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(13),
    color: PRO_COLORS.textPrimary,
  },
  statValueGreen: {
    color: PRO_COLORS.buyGreen,
  },
  statValueRed: {
    color: PRO_COLORS.sellRed,
  },

  // ─────────────────────────────────────────────────────────────────────────
  // ORDER BOOK
  // ─────────────────────────────────────────────────────────────────────────
  orderBookContainer: {
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
    backgroundColor: PRO_COLORS.bgSecondary,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: PRO_COLORS.border,
    overflow: 'hidden',
  },
  orderBookHeader: {
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: PRO_COLORS.border,
  },
  orderBookHeaderCell: {
    flex: 1,
  },
  orderBookHeaderText: {
    fontFamily: PRO_FONTS.medium,
    fontSize: moderateScale(10),
    color: PRO_COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  orderBookHeaderTextRight: {
    textAlign: 'right',
  },
  orderBookHeaderTextCenter: {
    textAlign: 'center',
  },
  orderBookBody: {
    flexDirection: 'row',
  },
  orderBookSide: {
    flex: 1,
  },
  orderBookRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(28),
    paddingHorizontal: horizontalScale(12),
    position: 'relative',
  },
  orderBookDepthBar: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    zIndex: 0,
  },
  orderBookDepthBarBid: {
    right: 0,
    backgroundColor: PRO_COLORS.buyGreenDim,
  },
  orderBookDepthBarAsk: {
    left: 0,
    backgroundColor: PRO_COLORS.sellRedDim,
  },
  orderBookPrice: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(12),
    flex: 1,
    zIndex: 1,
  },
  orderBookPriceBid: {
    color: PRO_COLORS.buyGreen,
    textAlign: 'right',
  },
  orderBookPriceAsk: {
    color: PRO_COLORS.sellRed,
  },
  orderBookQty: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(11),
    color: PRO_COLORS.textSecondary,
    flex: 1,
    zIndex: 1,
  },
  orderBookQtyBid: {
    textAlign: 'left',
    marginLeft: horizontalScale(8),
  },
  orderBookQtyAsk: {
    textAlign: 'right',
    marginRight: horizontalScale(8),
  },
  orderBookSpread: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(8),
    borderTopWidth: 1,
    borderTopColor: PRO_COLORS.border,
    backgroundColor: PRO_COLORS.bgTertiary,
  },
  orderBookSpreadText: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(11),
    color: PRO_COLORS.textMuted,
  },
  orderBookSpreadValue: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(11),
    color: PRO_COLORS.accentPurple,
    marginLeft: horizontalScale(4),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // DEPTH CHART
  // ─────────────────────────────────────────────────────────────────────────
  depthChartContainer: {
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
    backgroundColor: PRO_COLORS.bgSecondary,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: PRO_COLORS.border,
    padding: horizontalScale(16),
  },
  depthChartTitle: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(14),
    color: PRO_COLORS.textSecondary,
    marginBottom: verticalScale(16),
  },
  depthChartBars: {
    flexDirection: 'row',
    height: verticalScale(60),
    alignItems: 'flex-end',
  },
  depthChartBar: {
    flex: 1,
    marginHorizontal: 1,
    borderRadius: moderateScale(2),
    minHeight: 4,
  },
  depthChartBarBid: {
    backgroundColor: PRO_COLORS.buyGreen,
  },
  depthChartBarAsk: {
    backgroundColor: PRO_COLORS.sellRed,
  },
  depthChartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(8),
  },
  depthChartLabel: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(10),
    color: PRO_COLORS.textMuted,
  },

  // ─────────────────────────────────────────────────────────────────────────
  // DEPTH SUMMARY CARDS
  // ─────────────────────────────────────────────────────────────────────────
  depthCardsContainer: {
    flexDirection: 'row',
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
    gap: horizontalScale(12),
  },
  depthCard: {
    flex: 1,
    backgroundColor: PRO_COLORS.bgSecondary,
    borderRadius: moderateScale(12),
    padding: horizontalScale(14),
    borderWidth: 1,
  },
  depthCardBuy: {
    borderColor: PRO_COLORS.buyGreenDim,
  },
  depthCardSell: {
    borderColor: PRO_COLORS.sellRedDim,
  },
  depthCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  depthCardDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: horizontalScale(8),
  },
  depthCardDotBuy: {
    backgroundColor: PRO_COLORS.buyGreen,
  },
  depthCardDotSell: {
    backgroundColor: PRO_COLORS.sellRed,
  },
  depthCardTitle: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(12),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  depthCardTitleBuy: {
    color: PRO_COLORS.buyGreen,
  },
  depthCardTitleSell: {
    color: PRO_COLORS.sellRed,
  },
  depthCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(8),
  },
  depthCardLabel: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(12),
    color: PRO_COLORS.textMuted,
  },
  depthCardValue: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(12),
    color: PRO_COLORS.textPrimary,
  },

  // ─────────────────────────────────────────────────────────────────────────
  // PAIR SELECTOR MODAL
  // ─────────────────────────────────────────────────────────────────────────
  modalContainer: {
    flex: 1,
    backgroundColor: PRO_COLORS.bgPrimary,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: PRO_COLORS.border,
  },
  modalTitle: {
    fontFamily: PRO_FONTS.bold,
    fontSize: moderateScale(20),
    color: PRO_COLORS.textPrimary,
  },
  modalCloseButton: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    backgroundColor: PRO_COLORS.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalSearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: horizontalScale(16),
    marginVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(10),
    backgroundColor: PRO_COLORS.bgInput,
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: PRO_COLORS.border,
  },
  modalSearchInput: {
    flex: 1,
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(14),
    color: PRO_COLORS.textPrimary,
    marginLeft: horizontalScale(10),
    padding: 0,
  },
  modalPairItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: PRO_COLORS.border,
  },
  modalPairItemSelected: {
    backgroundColor: PRO_COLORS.accentPurpleDim,
  },
  modalPairIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: PRO_COLORS.bgCard,
  },
  modalPairInfo: {
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  modalPairName: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(15),
    color: PRO_COLORS.textPrimary,
  },
  modalPairVolume: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(12),
    color: PRO_COLORS.textMuted,
    marginTop: verticalScale(2),
  },
  modalPairPriceContainer: {
    alignItems: 'flex-end',
  },
  modalPairPrice: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(14),
    color: PRO_COLORS.textPrimary,
  },
  modalPairChange: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(12),
    marginTop: verticalScale(2),
  },
  modalPairChangeUp: {
    color: PRO_COLORS.buyGreen,
  },
  modalPairChangeDown: {
    color: PRO_COLORS.sellRed,
  },

  // ─────────────────────────────────────────────────────────────────────────
  // EMPTY STATE
  // ─────────────────────────────────────────────────────────────────────────
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(32),
  },
  emptyIcon: {
    width: moderateScale(80),
    height: moderateScale(80),
    marginBottom: verticalScale(24),
    opacity: 0.5,
  },
  emptyTitle: {
    fontFamily: PRO_FONTS.bold,
    fontSize: moderateScale(20),
    color: PRO_COLORS.textPrimary,
    marginBottom: verticalScale(8),
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(14),
    color: PRO_COLORS.textMuted,
    textAlign: 'center',
    marginBottom: verticalScale(24),
    lineHeight: moderateScale(20),
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
    paddingVertical: verticalScale(14),
    backgroundColor: PRO_COLORS.accentPurple,
    borderRadius: moderateScale(10),
  },
  emptyButtonText: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(15),
    color: PRO_COLORS.textPrimary,
    marginLeft: horizontalScale(8),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // LOADING
  // ─────────────────────────────────────────────────────────────────────────
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: verticalScale(200),
  },
  loadingText: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(13),
    color: PRO_COLORS.textMuted,
    marginTop: verticalScale(12),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SKELETON LOADER
  // ─────────────────────────────────────────────────────────────────────────
  skeleton: {
    backgroundColor: PRO_COLORS.bgCard,
    borderRadius: moderateScale(4),
  },
  skeletonShimmer: {
    backgroundColor: PRO_COLORS.bgHover,
  },
});

export default styles;

