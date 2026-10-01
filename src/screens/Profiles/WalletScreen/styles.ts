import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
  screen: {
    flex: 1,
    backgroundColor: r('zemin', K.h0A0E12),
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
    borderColor: r('vurgu', K.a2DD4A8_30, 0.3),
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
    backgroundColor: r('vurgu', K.a2DD4A8_08, 0.08),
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
    tintColor: r('vurgu', K.h2DD4A8),
  },
  heroBalanceContainer: {
    alignItems: 'center',
    paddingBottom: verticalScale(20),
  },
  heroBalance: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(32),
    color: r('metin', K.white),
  },
  heroChange: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: r('vurgu', K.h2DD4A8),
    marginTop: verticalScale(4),
  },

  // ── Barbell Strategy Card ─────────────
  barbellCard: {
    backgroundColor: r('kart', K.h0C1E27),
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
    color: r('metin', K.white),
  },
  barbellStar: {
    fontSize: moderateScale(12),
    color: r('vurgu', K.h2DD4A8),
    marginLeft: horizontalScale(4),
  },
  barbellSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    marginTop: verticalScale(2),
  },
  barbellActive: {
    color: r('vurgu', K.h2DD4A8),
  },
  barbellInactive: {
    color: r('soluk', K.aFFFFFF_50),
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
    backgroundColor: r('vurgu', K.h2DD4A8),
  },
  toggleTrackOff: {
    backgroundColor: r('girdi', K.aFFFFFF_20),
  },
  toggleThumb: {
    width: moderateScale(22),
    height: moderateScale(22),
    borderRadius: moderateScale(11),
    backgroundColor: r('metin', K.white),
  },

  // ── Category Cards ────────────────────
  categoryCard: {
    backgroundColor: r('kart', K.aFFFFFF_05),
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(16),
    paddingHorizontal: horizontalScale(16),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: r('cizgi', K.aFFFFFF_08),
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
    backgroundColor: r('vurgu', K.h2DD4A8),
    marginRight: horizontalScale(8),
  },
  categoryName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: r('metinYumusak', K.aFFFFFF_70),
  },
  categoryBalance: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(28),
    color: r('metin', K.white),
    marginTop: verticalScale(2),
  },
  categoryAuto: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('soluk', K.aFFFFFF_50),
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
    borderTopColor: r('cizgi', K.aFFFFFF_08),
  },
  expandLabel: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('metin', K.white),
  },
  expandToggle: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('vurgu', K.h2DD4A8),
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('solukIkincil', K.aFFFFFF_40),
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
    backgroundColor: r('vurgu', K.a2DD4A8_10, 0.1),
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
    color: r('vurgu', K.h2DD4A8),
  },
  listItemInfo: {
    flex: 1,
  },
  listItemName: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: r('metin', K.white),
  },
  listItemSub: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('soluk', K.aFFFFFF_50),
    marginTop: verticalScale(1),
  },
  listItemValue: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: r('metin', K.white),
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
    backgroundColor: r('vurgu', K.a2DD4A8_10, 0.1),
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: r('vurgu', K.a2DD4A8_20, 0.2),
  },
  connectButtonText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('vurgu', K.h2DD4A8),
  },
}));

export default useStyles;
