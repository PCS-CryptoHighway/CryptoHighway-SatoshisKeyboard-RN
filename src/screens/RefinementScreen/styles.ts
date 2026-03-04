import { StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.black2,
  },
  content: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
  },
  smithCard: {
    marginTop: verticalScale(10),
    marginBottom: verticalScale(14),
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: COLORS.white10,
    padding: moderateScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  smithImage: {
    width: moderateScale(64),
    height: moderateScale(64),
    borderRadius: moderateScale(12),
  },
  smithTextContainer: {
    flex: 1,
  },
  title: {
    color: COLORS.cyan,
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(22),
    marginBottom: verticalScale(4),
  },
  subtitle: {
    color: COLORS.white80,
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(13),
  },
  sectionTitle: {
    color: COLORS.white80,
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
    marginBottom: verticalScale(10),
    letterSpacing: 0.5,
  },
  inventoryContainer: {
    height: verticalScale(120),
    marginBottom: verticalScale(16),
  },
  inventoryContent: {
    paddingRight: horizontalScale(16),
  },
  inventoryItem: {
    width: horizontalScale(80),
    height: verticalScale(100),
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.white10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(12),
    padding: moderateScale(8),
  },
  inventoryItemActive: {
    borderColor: COLORS.cyan,
    backgroundColor: COLORS.cyan10,
  },
  inventoryImage: {
    width: moderateScale(48),
    height: moderateScale(48),
    marginBottom: verticalScale(8),
  },
  inventoryName: {
    color: COLORS.white80,
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(10),
    textAlign: 'center',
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
  dragItem: {
    position: 'absolute',
    width: moderateScale(64),
    height: moderateScale(64),
    zIndex: 100,
  },
  dragItemImage: {
    width: '100%',
    height: '100%',
  },
  statsContainer: {
    backgroundColor: COLORS.white5,
    borderRadius: moderateScale(16),
    padding: moderateScale(16),
    marginTop: verticalScale(8),
    borderWidth: 1,
    borderColor: COLORS.white10,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(12),
  },
  statsLabel: {
    color: COLORS.white60,
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
  },
  statsValue: {
    color: COLORS.white80,
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  statsValueHighlight: {
    color: COLORS.cyan,
    fontFamily: 'DMSans-Bold',
  },
  button: {
    backgroundColor: COLORS.cyanDark,
    borderRadius: moderateScale(12),
    height: verticalScale(48),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(24),
    marginBottom: verticalScale(32),
  },
  buttonDisabled: {
    backgroundColor: COLORS.white5,
    borderColor: COLORS.white10,
    borderWidth: 1,
  },
  buttonText: {
    color: COLORS.white,
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  buttonTextDisabled: {
    color: COLORS.textMutedDark,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(32),
  },
  emptyText: {
    color: COLORS.white60,
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginTop: verticalScale(16),
  },
});
