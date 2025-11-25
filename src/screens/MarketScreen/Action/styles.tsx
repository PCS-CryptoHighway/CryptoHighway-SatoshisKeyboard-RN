import { StyleSheet } from 'react-native';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

export default StyleSheet.create({
  container: {},
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  coinColumn: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: horizontalScale(8),
  },
  coinSymbol: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  priceText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(16),
  },
  section: {
    marginBottom: verticalScale(20),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(8),
    alignItems: 'center',
  },
  sectionLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionValue: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
  },
  cardsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    flex: 1,
    borderRadius: moderateScale(16),
    padding: horizontalScale(14),
  },
  cardLabel: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
    marginBottom: verticalScale(8),
  },
  cardInput: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(18),
    marginBottom: verticalScale(12),
  },
  segmented: {
    flexDirection: 'row',
    columnGap: horizontalScale(8),
  },
  segmentButton: {
    flex: 1,
    borderRadius: moderateScale(30),
    paddingVertical: verticalScale(6),
    alignItems: 'center',
    borderWidth: 1,
  },
  segmentText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
  amountValue: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(18),
    marginBottom: verticalScale(4),
  },
  balanceText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(10),
    marginBottom: verticalScale(12),
  },
  actionBar: {
    flexDirection: 'row',
    width: '100%',
    height: verticalScale(32),
    borderRadius: moderateScale(8),
    overflow: 'hidden',
  },
  actionButton: {
    flex: 1,
    height: '100%',
    paddingHorizontal: horizontalScale(12),
  },

  alignLeft: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  alignRight: {
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  actionButtonText: {
    fontFamily: 'DMSans-SemiBold',
    fontSize: moderateScale(14),
    paddingHorizontal: horizontalScale(1),
  },
  actionTextWrapper: {
    paddingHorizontal: horizontalScale(14),
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
});
