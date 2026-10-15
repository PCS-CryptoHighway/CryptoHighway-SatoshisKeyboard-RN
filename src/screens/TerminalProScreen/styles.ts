/**
 * Pro Screen Styles
 * Jupiter-inspired professional trading terminal theme
 */

import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

// Renkler (eski PRO_COLORS paleti) artık her kullanım yerinde ROL ile yazılır:
// r(rol, K.<classic>) — Classic'te bayt bayt aynı, SK'de seçili temanın rolü.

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

export const useStyles = ekranStili(r => ({
  // ─────────────────────────────────────────────────────────────────────────
  // CONTAINER & LAYOUT
  // ─────────────────────────────────────────────────────────────────────────
  container: {
    flex: 1,
    backgroundColor: r('zemin', K.h0A0A0C),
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
    color: r('metinYumusak', K.hA1A1AA),
    letterSpacing: 0.5,
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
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
    backgroundColor: r('derinlik', K.h101014),
    borderBottomWidth: 1,
    borderBottomColor: r('cizgi', K.h27272A),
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
    backgroundColor: r('girdi', K.h1C1C22),
  },
  pairIconPlaceholder: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: r('girdi', K.h1C1C22),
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
    color: r('metin', K.white),
  },
  pairQuote: {
    fontFamily: PRO_FONTS.medium,
    fontSize: moderateScale(13),
    color: r('soluk', K.h71717A),
    marginTop: verticalScale(2),
  },
  pairSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
    backgroundColor: r('girdi', K.h1C1C22),
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: r('cizgi', K.h27272A),
  },
  pairSelectorText: {
    fontFamily: PRO_FONTS.medium,
    fontSize: moderateScale(12),
    color: r('metinYumusak', K.hA1A1AA),
    marginRight: horizontalScale(4),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // LIVE TICKER
  // ─────────────────────────────────────────────────────────────────────────
  tickerContainer: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(16),
    backgroundColor: r('kart', K.white5),
  },
  tickerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  tickerPrice: {
    fontFamily: PRO_FONTS.monoBold,
    fontSize: moderateScale(32),
    color: r('metin', K.white),
    letterSpacing: -0.5,
  },
  tickerPriceUp: {
    color: r('kazanc', K.h00DC82),
  },
  tickerPriceDown: {
    color: r('zarar', K.hFF4757),
  },
  tickerChange: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(6),
    borderRadius: moderateScale(6),
  },
  tickerChangeUp: {
    backgroundColor: r('kazanc', K.a00DC82_12, 0.12),
  },
  tickerChangeDown: {
    backgroundColor: r('zarar', K.aFF4757_12, 0.12),
  },
  tickerChangeText: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(14),
  },
  tickerChangeTextUp: {
    color: r('kazanc', K.h00DC82),
  },
  tickerChangeTextDown: {
    color: r('zarar', K.hFF4757),
  },
  tickerSubtext: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(12),
    color: r('soluk', K.h71717A),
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
    backgroundColor: r('kart', K.white5),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    overflow: 'hidden',
  },
  statItem: {
    width: '33.33%',
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(12),
    borderRightWidth: 1,
    borderRightColor: r('cizgi', K.white10),
    borderBottomWidth: 1,
    borderBottomColor: r('cizgi', K.white10),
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
    color: r('soluk', K.h71717A),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 0.5,
    marginBottom: verticalScale(4),
  },
  statValue: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(13),
    color: r('metin', K.white),
  },
  statValueGreen: {
    color: r('kazanc', K.h00DC82),
  },
  statValueRed: {
    color: r('zarar', K.hFF4757),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // ORDER BOOK
  // ─────────────────────────────────────────────────────────────────────────
  orderBookContainer: {
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
    backgroundColor: r('kart', K.white5),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    overflow: 'hidden',
  },
  orderBookHeader: {
    flexDirection: 'row',
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: r('cizgi', K.white10),
  },
  orderBookHeaderCell: {
    flex: 1,
  },
  orderBookHeaderText: {
    fontFamily: PRO_FONTS.medium,
    fontSize: moderateScale(10),
    color: r('soluk', K.h71717A),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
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
    backgroundColor: r('kazanc', K.a00DC82_12, 0.12),
  },
  orderBookDepthBarAsk: {
    left: 0,
    backgroundColor: r('zarar', K.aFF4757_12, 0.12),
  },
  orderBookPrice: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(12),
    flex: 1,
    zIndex: 1,
  },
  orderBookPriceBid: {
    color: r('kazanc', K.h00DC82),
    textAlign: 'right',
  },
  orderBookPriceAsk: {
    color: r('zarar', K.hFF4757),
  },
  orderBookQty: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(11),
    color: r('metinYumusak', K.hA1A1AA),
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
    borderTopColor: r('cizgi', K.white10),
    backgroundColor: r('girdi', K.white5),
  },
  orderBookSpreadText: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(11),
    color: r('soluk', K.h71717A),
  },
  orderBookSpreadValue: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(11),
    color: r('menekse', K.h8B5CF6),
    marginLeft: horizontalScale(4),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // DEPTH CHART
  // ─────────────────────────────────────────────────────────────────────────
  depthChartContainer: {
    marginHorizontal: horizontalScale(16),
    marginTop: verticalScale(16),
    backgroundColor: r('kart', K.white5),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    padding: horizontalScale(16),
  },
  depthChartTitle: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(14),
    color: r('metinYumusak', K.hA1A1AA),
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
    backgroundColor: r('kazanc', K.h00DC82),
  },
  depthChartBarAsk: {
    backgroundColor: r('zarar', K.hFF4757),
  },
  depthChartLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: verticalScale(8),
  },
  depthChartLabel: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(10),
    color: r('soluk', K.h71717A),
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
    backgroundColor: r('kart', K.white5),
    borderRadius: moderateScale(12),
    padding: horizontalScale(14),
    borderWidth: 1,
  },
  depthCardBuy: {
    borderColor: r('kazanc', K.a00DC82_12, 0.12),
  },
  depthCardSell: {
    borderColor: r('zarar', K.aFF4757_12, 0.12),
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
    backgroundColor: r('kazanc', K.h00DC82),
  },
  depthCardDotSell: {
    backgroundColor: r('zarar', K.hFF4757),
  },
  depthCardTitle: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(12),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 0.5,
  },
  depthCardTitleBuy: {
    color: r('kazanc', K.h00DC82),
  },
  depthCardTitleSell: {
    color: r('zarar', K.hFF4757),
  },
  depthCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(8),
  },
  depthCardLabel: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(12),
    color: r('soluk', K.h71717A),
  },
  depthCardValue: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(12),
    color: r('metin', K.white),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // PAIR SELECTOR MODAL
  // ─────────────────────────────────────────────────────────────────────────
  modalContainer: {
    flex: 1,
    backgroundColor: r('zemin', K.h0A0A0C),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: horizontalScale(20),
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: r('cizgi', K.h27272A),
  },
  modalTitle: {
    fontFamily: PRO_FONTS.bold,
    fontSize: moderateScale(20),
    color: r('metin', K.white),
  },
  modalCloseButton: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    backgroundColor: r('girdi', K.h1C1C22),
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
    backgroundColor: r('girdi', K.h0E0E12),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: r('cizgi', K.h27272A),
  },
  modalSearchInput: {
    flex: 1,
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(14),
    color: r('metin', K.white),
    marginLeft: horizontalScale(10),
    padding: 0,
  },
  modalPairItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    paddingHorizontal: horizontalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: r('cizgi', K.h27272A),
  },
  modalPairItemSelected: {
    backgroundColor: r('vurgu', K.a8B5CF6_15, 0.15),
  },
  modalPairIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: r('girdi', K.h1C1C22),
  },
  modalPairInfo: {
    flex: 1,
    marginLeft: horizontalScale(12),
  },
  modalPairName: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(15),
    color: r('metin', K.white),
  },
  modalPairVolume: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(12),
    color: r('soluk', K.h71717A),
    marginTop: verticalScale(2),
  },
  modalPairPriceContainer: {
    alignItems: 'flex-end',
  },
  modalPairPrice: {
    fontFamily: PRO_FONTS.monoMedium,
    fontSize: moderateScale(14),
    color: r('metin', K.white),
  },
  modalPairChange: {
    fontFamily: PRO_FONTS.mono,
    fontSize: moderateScale(12),
    marginTop: verticalScale(2),
  },
  modalPairChangeUp: {
    color: r('kazanc', K.h00DC82),
  },
  modalPairChangeDown: {
    color: r('zarar', K.hFF4757),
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
    color: r('metin', K.white),
    marginBottom: verticalScale(8),
    textAlign: 'center',
  },
  emptySubtitle: {
    fontFamily: PRO_FONTS.regular,
    fontSize: moderateScale(14),
    color: r('soluk', K.h71717A),
    textAlign: 'center',
    marginBottom: verticalScale(24),
    lineHeight: moderateScale(20),
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(24),
    paddingVertical: verticalScale(14),
    backgroundColor: r('vurgu', K.h8B5CF6),
    borderRadius: moderateScale(10),
  },
  emptyButtonText: {
    fontFamily: PRO_FONTS.semiBold,
    fontSize: moderateScale(15),
    color: r('vurguUstu', K.white),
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
    color: r('soluk', K.h71717A),
    marginTop: verticalScale(12),
  },

  // ─────────────────────────────────────────────────────────────────────────
  // SKELETON LOADER
  // ─────────────────────────────────────────────────────────────────────────
  skeleton: {
    backgroundColor: r('girdi', K.h1C1C22),
    borderRadius: moderateScale(4),
  },
  skeletonShimmer: {
    backgroundColor: r('kart', K.h222228),
  },
}));

export default useStyles;

