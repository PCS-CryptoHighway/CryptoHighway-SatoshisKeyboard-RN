import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface UnderlineSegmentedPickerWithoutFrameProps {
  selection: number;
  items: string[];
  onSelectionChange: (index: number) => void;
  color?: string;
  alignLeft?: boolean; // To align content to left
}

const UnderlineSegmentedPickerWithoutFrame: React.FC<
  UnderlineSegmentedPickerWithoutFrameProps
> = ({ selection, items, onSelectionChange, color, alignLeft = false }) => {
  const { theme } = useTheme();
  const underlineColor = color || theme.colors.primary;

  return (
    <View style={[styles.container, alignLeft && styles.alignLeft]}>
      {items.map((item, index) => {
        const isSelected = selection === index;

        return (
          <TouchableOpacity
            key={index}
            onPress={() => onSelectionChange(index)}
            style={styles.itemContainer}
          >
            <View style={styles.itemContent}>
              <Text
                style={[
                  styles.itemText,
                  isSelected && styles.selectedText,
                  {
                    color: isSelected
                      ? theme.colors.onBackground
                      : theme.colors.text.muted2,
                    fontFamily: isSelected ? 'DMSans-Bold' : 'DMSans-Regular',
                  },
                ]}
              >
                {item}
              </Text>

              {isSelected && (
                <View
                  style={[
                    styles.underline,
                    {
                      backgroundColor: underlineColor,
                    },
                  ]}
                />
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: horizontalScale(16),
  },
  alignLeft: {
    alignSelf: 'flex-start', // Content stays on left
  },
  itemContainer: {
    // No flex, each item takes its natural width
  },
  itemContent: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(6),
    position: 'relative',
  },
  itemText: {
    fontSize: moderateScale(16),
  },
  selectedText: {
    // Additional styles for selected text if needed
  },
  underline: {
    position: 'absolute',
    bottom: 0,
    left: horizontalScale(10),
    right: horizontalScale(10),
    height: verticalScale(2),
  },
});

export default UnderlineSegmentedPickerWithoutFrame;
