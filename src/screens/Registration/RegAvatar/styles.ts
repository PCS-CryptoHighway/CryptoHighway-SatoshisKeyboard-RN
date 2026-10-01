import { moderateScale, verticalScale } from '../../../utils/metrics';
import { ekranStili } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';

const useStyles = ekranStili(r => ({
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
    borderColor: r('vurgu', K.cyan),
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
    color: r('metin', K.white),
    marginTop: verticalScale(12),
  },
  previewUsername: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
    color: r('solukIkincil', K.white40),
    marginTop: verticalScale(2),
  },

  // Filter bar
  filterBar: {
    flexDirection: 'row',
    backgroundColor: r('girdi', K.black20),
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
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
  filterText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
    color: r('soluk', K.white60),
  },
  filterTextActive: {
    fontFamily: 'Inter-SemiBold',
    color: r('vurgu', K.cyan),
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
    borderColor: r('vurgu', K.cyan),
  },
  avatarImage: {
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: r('girdi', K.white5),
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
    color: r('solukIkincil', K.white40),
  },
}));

export default useStyles;
