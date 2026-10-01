import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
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
  const r = useRenk();
  const underlineColor = color || r('vurgu', K.cyan);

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
                      ? r('metin', K.white2)
                      : r('soluk', K.textMutedDark2),
                    fontFamily: isSelected ? 'Inter-Bold' : 'Inter-Regular',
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
