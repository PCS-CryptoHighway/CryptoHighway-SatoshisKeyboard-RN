import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

// ── Design Tokens (from spec) ────────────────────────────
const ACCENT = '#2DD4A8';
const SCREEN_BG = '#0A0E12';
const HERO_GRADIENT_START = '#0A2A1F';
const HERO_GRADIENT_MID = '#0D3B2E';
const HERO_GRADIENT_END = '#061A12';
const BARBELL_BG = '#0C1E27';
const TEXT_PRIMARY = '#FFFFFF';
const TEXT_70 = 'rgba(255,255,255,0.7)';
const TEXT_50 = 'rgba(255,255,255,0.5)';
const TEXT_40 = 'rgba(255,255,255,0.4)';
const CARD_BG = 'rgba(255,255,255,0.05)';
const CARD_BORDER = 'rgba(255,255,255,0.08)';

export default StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SCREEN_BG,
  },
  backHeader: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(12),
  },
  scroll: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(48),
  },

  // ── Hero Balance Card ─────────────────
  heroCard: {
    height: verticalScale(220),
    borderRadius: moderateScale(20),
    overflow: 'hidden',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(16),
    borderWidth: 1.5,
    borderColor: 'rgba(45,212,168,0.3)',
  },
  heroGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  heroGlow: {
    position: 'absolute',
    top: -30,
    alignSelf: 'center',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(45,212,168,0.08)',
  },
  heroCatContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  heroCatImage: {
    width: moderateScale(80),
    height: moderateScale(80),
    resizeMode: 'contain',
    opacity: 0.6,
    tintColor: ACCENT,
  },
  heroBalanceContainer: {
    alignItems: 'center',
    paddingBottom: verticalScale(20),
  },
  heroBalance: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(32),
    color: TEXT_PRIMARY,
  },
  heroChange: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: ACCENT,
    marginTop: verticalScale(4),
  },

  // ── Barbell Strategy Card ─────────────
  barbellCard: {
    backgroundColor: BARBELL_BG,
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  barbellLeft: {
    flex: 1,
  },
  barbellTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  barbellTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: TEXT_PRIMARY,
  },
  barbellStar: {
    fontSize: moderateScale(12),
    color: ACCENT,
    marginLeft: horizontalScale(4),
  },
  barbellSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    marginTop: verticalScale(2),
  },
  barbellActive: {
    color: ACCENT,
  },
  barbellInactive: {
    color: TEXT_50,
  },

  // ── Toggle Switch ─────────────────────
  toggleTrack: {
    width: horizontalScale(50),
    height: verticalScale(28),
    borderRadius: moderateScale(14),
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(3),
  },
  toggleTrackOn: {
    backgroundColor: ACCENT,
  },
  toggleTrackOff: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  toggleThumb: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    backgroundColor: '#FFFFFF',
  },

  // ── Category Cards ────────────────────
  categoryCard: {
    backgroundColor: CARD_BG,
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: CARD_BORDER,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(4),
  },
  categoryDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: ACCENT,
    marginRight: horizontalScale(8),
  },
  categoryName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: TEXT_70,
  },
  categoryBalance: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(28),
    color: TEXT_PRIMARY,
    marginTop: verticalScale(2),
  },
  categoryAuto: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: TEXT_50,
    marginTop: verticalScale(2),
  },

  // ── Expandable List ───────────────────
  expandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: verticalScale(12),
    paddingTop: verticalScale(10),
    borderTopWidth: 1,
    borderTopColor: CARD_BORDER,
  },
  expandLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: TEXT_PRIMARY,
  },
  expandToggle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: ACCENT,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: TEXT_40,
    textAlign: 'center',
    marginTop: verticalScale(12),
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(10),
  },
  listItemIcon: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
    backgroundColor: 'rgba(45,212,168,0.1)',
    marginRight: horizontalScale(12),
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  listItemImage: {
    width: moderateScale(36),
    height: moderateScale(36),
    borderRadius: moderateScale(18),
  },
  listItemIconText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: ACCENT,
  },
  listItemInfo: {
    flex: 1,
  },
  listItemName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: TEXT_PRIMARY,
  },
  listItemSub: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: TEXT_50,
    marginTop: verticalScale(1),
  },
  listItemValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: TEXT_PRIMARY,
  },

  // ── Loading ───────────────────────────
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ── Solana connect ────────────────────
  connectButton: {
    marginTop: verticalScale(10),
    backgroundColor: 'rgba(45,212,168,0.1)',
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(45,212,168,0.2)',
  },
  connectButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: ACCENT,
  },
});

// ── Exported tokens for use in index.tsx ─────────────────
export const WALLET_COLORS = {
  ACCENT,
  SCREEN_BG,
  HERO_GRADIENT_START,
  HERO_GRADIENT_MID,
  HERO_GRADIENT_END,
  TEXT_PRIMARY,
  TEXT_70,
  TEXT_50,
  TEXT_40,
  BARBELL_BG,
};
