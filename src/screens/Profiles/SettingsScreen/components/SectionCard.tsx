import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { Icon } from '../../../../components/Icon';
import { COLORS } from '../../../../theme/colors';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../../utils/metrics';

export type SectionCardRow = {
  title: string;
  onPress?: () => void;
  rightText?: string;
  rightTextStyle?: TextStyle;
  hideArrow?: boolean;
  rightElement?: React.ReactNode;
};

interface SectionCardProps {
  rows: SectionCardRow[];
  style?: ViewStyle;
}

const SectionCard: React.FC<SectionCardProps> = ({ rows, style }) => {
  return (
    <View style={[styles.card, style]}>
      {rows.map((row, index) => (
        <View key={`${row.title}-${index}`}>
          <Pressable
            style={[
              styles.row,
              index === 0 ? styles.firstRow : styles.rowWithTopPadding,
              index === rows.length - 1 ? styles.lastRow : null,
            ]}
            onPress={row.onPress}
            disabled={!row.onPress}
          >
            <Text style={styles.rowTitle}>{row.title}</Text>

            <View style={styles.rightArea}>
              {row.rightText ? (
                <Text style={[styles.rightText, row.rightTextStyle]}>
                  {row.rightText}
                </Text>
              ) : null}

              {row.rightElement}

              {row.hideArrow ? null : (
                <Icon
                  name="right"
                  width={12}
                  height={12}
                  color={COLORS.white40}
                />
              )}
            </View>
          </Pressable>

          {index === rows.length - 1 ? null : <View style={styles.divider} />}
        </View>
      ))}
    </View>
  );
};

export default SectionCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.black20,
    borderRadius: moderateScale(24),
    paddingHorizontal: horizontalScale(16),
  },
  row: {
    minHeight: verticalScale(44),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: horizontalScale(8),
  },
  firstRow: {
    paddingTop: verticalScale(20),
  },
  rowWithTopPadding: {
    paddingTop: verticalScale(16),
  },
  lastRow: {
    paddingBottom: verticalScale(20),
  },
  rowTitle: {
    flex: 1,
    paddingLeft: horizontalScale(8),
    color: COLORS.white,
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
  },
  rightArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  rightText: {
    color: COLORS.white60,
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(13),
  },
  divider: {
    height: 1,
    marginTop: verticalScale(16),
    backgroundColor: COLORS.white5,
  },
});
