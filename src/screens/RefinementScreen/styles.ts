import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

export const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    backgroundColor: r('zemin', K.black2),
  },
  content: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  sectionTitle: {
    color: r('metinYumusak', K.white80),
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    marginBottom: verticalScale(10),
    marginTop: verticalScale(8),
    letterSpacing: 0.5,
  },
  inventoryContainer: {
    marginBottom: verticalScale(16),
  },
  inventoryList: {
    height: verticalScale(130),
  },
  inventoryContent: {
    paddingRight: horizontalScale(16),
    paddingBottom: verticalScale(4),
    alignItems: 'center',
  },
  inventoryItem: {
    width: horizontalScale(92),
    minHeight: verticalScale(118),
    backgroundColor: r('kart', K.white5),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: horizontalScale(12),
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(10),
  },
  inventoryItemActive: {
    borderColor: r('vurgu', K.cyan),
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
  inventoryImage: {
    width: moderateScale(52),
    height: moderateScale(52),
    marginBottom: verticalScale(10),
  },
  inventoryName: {
    color: r('metinYumusak', K.white80),
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    lineHeight: moderateScale(14),
    textAlign: 'center',
    width: '100%',
  },
  anvilArea: {
    height: verticalScale(210),
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  anvilImage: {
    width: moderateScale(182),
    height: moderateScale(182),
    opacity: 0.95,
  },
  anvilActive: {
    opacity: 1,
    transform: [{ scale: 1.04 }],
  },
  anvilItem: {
    position: 'absolute',
    width: moderateScale(64),
    height: moderateScale(64),
    left: '50%',
    marginLeft: -moderateScale(74),
    bottom: verticalScale(18),
    zIndex: 2,
  },
  anvilItemImage: {
    width: '100%',
    height: '100%',
  },
  statsContainer: {
    backgroundColor: r('kart', K.white5),
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    marginTop: verticalScale(8),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  statsLabel: {
    color: r('soluk', K.white60),
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
  },
  statsValue: {
    color: r('metinYumusak', K.white80),
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
  },
  statsValueHighlight: {
    color: r('vurgu', K.cyan),
    fontFamily: 'Inter-Bold',
  },
  button: {
    backgroundColor: r('vurgu', K.cyanDark),
    borderRadius: moderateScale(12),
    height: verticalScale(48),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(24),
    marginBottom: verticalScale(32),
  },
  buttonDisabled: {
    backgroundColor: r('girdi', K.white5),
    borderColor: r('cizgi', K.white10),
    borderWidth: 1,
  },
  buttonText: {
    color: r('vurguUstu', K.white),
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
  },
  buttonTextDisabled: {
    color: r('solukIkincil', K.textMutedDark),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(32),
  },
  emptyText: {
    color: r('soluk', K.white60),
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginTop: verticalScale(16),
  },
}));
