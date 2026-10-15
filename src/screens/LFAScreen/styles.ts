import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

export const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: horizontalScale(16),
  },

  // ── Idle countdown banner ────────────────────────────────
  idleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(10),
    paddingHorizontal: horizontalScale(2),
  },
  idleLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 0.6,
  },
  idleValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
  },
  idleValueDanger: { color: r('kimlik', K.hFF4500) },
  statBoxCpsHot: { color: r('kimlik', K.hFF6B35) },

  // ── Stats Card ──────────────────────────────────────────
  statsCard: {
    marginTop: verticalScale(12),
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    borderWidth: 1,
  },
  statsRow: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  statBox: {
    flex: 1,
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    borderWidth: 1,
    alignItems: 'center',
    gap: verticalScale(4),
  },
  statBoxLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 0.8,
  },
  statBoxValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(22),
  },
  statBoxSub: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(9),
  },
  // Combo box (purple)
  statBoxCombo: {
    backgroundColor: r('kimlik', K.h7C3AED18),
    borderColor: r('kimlik', K.h7C3AED40),
  },
  statBoxComboLabel: { color: r('kimlik', K.hA78BFA) },
  statBoxComboValue: { color: r('kimlik', K.hDDD6FE) },
  // CPS box (fire orange)
  statBoxCps: {
    backgroundColor: r('kimlik', K.hFF450018),
    borderColor: r('kimlik', K.hFF450040),
  },
  statBoxCpsLabel: { color: r('kimlik', K.hFF6B35) },
  statBoxCpsValue: { color: r('kimlik', K.hFED7AA) },
  // CPC box (blue)
  statBoxCpc: {
    backgroundColor: r('kimlik', K.h00BFFF18),
    borderColor: r('kimlik', K.h00BFFF40),
  },
  statBoxCpcLabel: { color: r('kimlik', K.h38BDF8) },
  statBoxCpcValue: { color: r('kimlik', K.hBAE6FD) },
  // Section badge (purple)
  sectionBadgePurple: { backgroundColor: r('kimlik', K.h7C3AED22) },
  sectionBadgePurpleText: { color: r('kimlik', K.hA78BFA) },

  // ── Section header ──────────────────────────────────────
  sectionHeader: {
    marginTop: verticalScale(20),
    marginBottom: verticalScale(10),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    letterSpacing: 0.5,
  },
  sectionBadge: {
    borderRadius: moderateScale(8),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
  },
  sectionBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
  },

  // ── Slots ───────────────────────────────────────────────
  slotsRow: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  slotCard: {
    flex: 1,
    minHeight: verticalScale(80),
    borderRadius: moderateScale(14),
    borderWidth: 1,
    padding: moderateScale(10),
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  slotGlow: {
    position: 'absolute',
    top: -moderateScale(20),
    right: -moderateScale(20),
    width: moderateScale(60),
    height: moderateScale(60),
    borderRadius: moderateScale(30),
    opacity: 0.15,
  },
  slotLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(9),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 1,
  },
  slotItemName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
    marginTop: verticalScale(4),
  },
  slotEmpty: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    fontStyle: 'italic',
  },

  // ── Item Cards ──────────────────────────────────────────
  itemCard: {
    borderRadius: moderateScale(14),
    borderWidth: 1,
    marginBottom: verticalScale(8),
    overflow: 'hidden',
  },
  itemCardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
    gap: horizontalScale(12),
  },
  itemColorBar: {
    width: 3,
    height: '100%',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  itemIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemIconText: {
    fontSize: moderateScale(18),
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
  },
  itemDescription: {
    marginTop: verticalScale(2),
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    lineHeight: moderateScale(14),
  },
  itemStatRow: {
    marginTop: verticalScale(6),
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  itemStatLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(9),
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 0.6,
  },
  itemStatValue: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
  },
  itemActions: {
    alignItems: 'flex-end',
    gap: verticalScale(6),
  },
  equipButton: {
    borderRadius: moderateScale(8),
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(6),
    borderWidth: 1,
    minWidth: horizontalScale(70),
    alignItems: 'center',
  },
  equipButtonText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
  },
  equippedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
    borderRadius: moderateScale(6),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
  },
  equippedBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(9),
  },
  levelBadge: {
    borderRadius: moderateScale(6),
    paddingHorizontal: horizontalScale(6),
    paddingVertical: verticalScale(2),
  },
  levelBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(9),
  },

  // ── Not owned placeholder ────────────────────────────────
  notOwnedCard: {
    borderRadius: moderateScale(14),
    borderWidth: 1,
    borderStyle: 'dashed',
    marginBottom: verticalScale(8),
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(12),
    gap: horizontalScale(12),
    opacity: 0.5,
  },
  notOwnedIcon: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(10),
    justifyContent: 'center',
    alignItems: 'center',
  },
  notOwnedInfo: {
    flex: 1,
  },
  notOwnedName: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
  },
  notOwnedDesc: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    marginTop: verticalScale(2),
  },
  notOwnedTag: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(9),
    borderRadius: moderateScale(6),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderWidth: 1,
    borderStyle: 'dashed',
  },

  // ── Info Section ─────────────────────────────────────────
  infoDivider: {
    height: 1,
    backgroundColor: r('cizgi', K.aFFFFFF_05),
    marginVertical: verticalScale(20),
  },
  infoTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: r('metin', K.white),
    marginBottom: verticalScale(12),
  },
  infoCard: {
    backgroundColor: r('kart', K.aFFFFFF_05),
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    marginBottom: verticalScale(12),
  },
  infoCardTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    color: r('menekse', K.hA78BFA),
    marginBottom: verticalScale(6),
  },
  infoCardText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('soluk', K.aFFFFFF_60),
    lineHeight: moderateScale(20),
  },

  // ── LFA dock ────────────────────────────────────────────
  lfaDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
}));
