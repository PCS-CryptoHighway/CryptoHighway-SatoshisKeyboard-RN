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
    backgroundColor: r('zemin', K.black2),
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
    backgroundColor: r('kimlik', K.aFFD700_15),
    borderWidth: 2,
    borderColor: r('kimlik', K.lfaGold),
  },
  badgeCircleLocked: {
    backgroundColor: r('girdi', K.aFFFFFF_05),
    borderWidth: 2,
    borderColor: r('cizgi', K.white10),
  },
  badgeEmoji: {
    fontSize: moderateScale(42),
  },
  badgeTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(20),
    color: r('metin', K.white),
    marginBottom: verticalScale(4),
  },
  badgeSubtitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: r('solukIkincil', K.white40),
    textAlign: 'center',
  },
  badgeMultiplier: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: r('altinMetin', K.lfaGold),
    marginTop: verticalScale(8),
  },
  // KARAR 67 — pasif satırı (D6) + uyku açıklaması
  passiveLine: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('metin', K.white),
    marginTop: verticalScale(8),
    textAlign: 'center',
  },
  passiveAsleepLine: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('soluk', K.white60),
    marginTop: verticalScale(4),
    textAlign: 'center',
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
    backgroundColor: r('kimlik', K.lfaGold),
  },
  progressDotEmpty: {
    backgroundColor: r('girdi', K.white10),
  },
  progressText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: r('soluk', K.white60),
    marginLeft: horizontalScale(4),
  },
  // Slots
  slotsSection: {
    marginTop: verticalScale(24),
  },
  sectionTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(15),
    color: r('metin', K.white),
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
    backgroundColor: r('kimlik', K.aFFD700_08),
    borderColor: r('kimlik', K.aFFD700_30),
  },
  slotCardEmpty: {
    backgroundColor: r('girdi', K.aFFFFFF_04),
    borderColor: r('cizgi', K.white10),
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
    color: r('metin', K.white),
    textAlign: 'center',
  },
  slotLevel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(10),
    color: r('altinMetin', K.lfaGold),
  },
  slotEmpty: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(10),
    color: r('solukIkincil', K.white40),
    textAlign: 'center',
  },
  // Item list
  itemsSection: {
    marginTop: verticalScale(24),
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: r('kart', K.cardBg),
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
    color: r('metin', K.white),
  },
  itemDesc: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white40),
    marginTop: verticalScale(2),
  },
  actionBtn: {
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(8),
    borderRadius: moderateScale(8),
    borderWidth: 1,
  },
  equipBtn: {
    backgroundColor: r('kimlik', K.aFFD700_12),
    borderColor: r('kimlik', K.lfaGold),
  },
  unequipBtn: {
    backgroundColor: r('girdi', K.aFFFFFF_05),
    borderColor: r('cizgi', K.white10),
  },
  actionBtnText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(11),
  },
  equipBtnText: {
    color: r('altinMetin', K.lfaGold),
  },
  unequipBtnText: {
    color: r('soluk', K.white60),
  },
  // KARAR 67 — pasif seçici (yalnız sahip olunan eşyalar)
  pickerRule: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white40),
    marginTop: -verticalScale(6),
    marginBottom: verticalScale(10),
  },
  pickerRowSelected: {
    borderWidth: 1,
    borderColor: r('kimlik', K.lfaGold),
  },
  pickerError: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: r('zarar', K.error),
    marginBottom: verticalScale(8),
  },
  notOwnedText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white20),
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
    color: r('solukIkincil', K.white40),
  },
}));
