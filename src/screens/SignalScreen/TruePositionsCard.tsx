import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import Check from '../../assets/icons/Check.svg';
import Play from '../../assets/icons/play.svg';
import { SheetAPI } from '../../store/sheetStore';

const TruePositionsCard = () => {
  const { theme } = useTheme();

  const handleApplySignal = () => {
    SheetAPI.open(
      'dialog',
      {
        title: 'Apply Signal',
        message:
          'This action will affect open positions. Do you want to continue?',
        primary: {
          label: 'Apply',
          onPress: async () => {},
        },
        secondary: {
          label: 'Cancel',
          onPress: async () => {},
        },
      },
      {
        allowBackdropClose: true,
        snapPoints: ['30%'],
      },
    );
  };

  return (
    <View style={styles.wrapper}>
      <View
        style={[styles.container, { backgroundColor: theme.colors.surface }]}
      >
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          True Positions
        </Text>
        <View style={styles.descriptionContainer}>
          <Text style={[styles.description, { color: theme.colors.primary }]}>
            Bull
          </Text>
          <Check
            color={theme.colors.primary}
            width={horizontalScale(16)}
            height={verticalScale(16)}
          />
        </View>
      </View>

      <View
        style={[
          styles.detailsContainer,
          { backgroundColor: theme.colors.surface + 'a6' },
        ]}
      >
        <View
          style={[
            styles.detailsTextContainer,
            { marginTop: verticalScale(12) },
          ]}
        >
          <Text
            style={[styles.detailsText, { color: theme.colors.onBackground }]}
          >
            %22
          </Text>
          <Text
            style={[styles.detailsText, { color: theme.colors.onBackground }]}
          >
            Spot $BTC
          </Text>
        </View>
        <View style={styles.detailsTextContainer}>
          <Text
            style={[styles.detailsText, { color: theme.colors.onBackground }]}
          >
            %16
          </Text>
          <Text
            style={[styles.detailsText, { color: theme.colors.onBackground }]}
          >
            Spot $ETH
          </Text>
        </View>
        <View style={styles.detailsTextContainer}>
          <Text
            style={[styles.detailsText, { color: theme.colors.onBackground }]}
          >
            %60
          </Text>
          <Text
            style={[styles.detailsText, { color: theme.colors.onBackground }]}
          >
            Cash $
          </Text>
        </View>
      </View>

      {/* Buton wrapper'ın içinde ve kartın üzerinde */}
      <TouchableOpacity
        style={[
          styles.floatingButton,
          { backgroundColor: theme.colors.primary },
        ]}
        onPress={handleApplySignal}
      >
        <View style={styles.iconContainer}>
          <Play
            width={moderateScale(16)}
            height={moderateScale(16)}
            fill={theme.colors.background}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
};

export default TruePositionsCard;

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignSelf: 'center',
    marginTop: verticalScale(16),
  },
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    columnGap: horizontalScale(16),
    width: moderateScale(280),
    height: verticalScale(33),
  },
  title: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
  },
  description: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(14),
  },
  descriptionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  detailsContainer: {
    width: moderateScale(280),
    height: verticalScale(93),
  },
  detailsTextContainer: {
    flexDirection: 'row',
    alignSelf: 'center',
    columnGap: horizontalScale(8),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(2),
  },
  detailsText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
  iconContainer: {
    marginLeft: horizontalScale(2),
  },
  floatingButton: {
    position: 'absolute',
    bottom: verticalScale(8),
    right: horizontalScale(8),
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    justifyContent: 'center',
    alignItems: 'center',
  },
});
