import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

interface UnderlineSegmentedPickerProps {
  selection: number;
  items: string[];
  onSelectionChange: (index: number) => void;
  color?: string;
}

const UnderlineSegmentedPicker: React.FC<UnderlineSegmentedPickerProps> = ({
  selection,
  items,
  onSelectionChange,
  color,
}) => {
  const { theme } = useTheme();
  const underlineColor = color || theme.colors.primary;

  return (
    <View style={styles.container}>
      {items.map((item, index) => (
        <TouchableOpacity
          key={index}
          style={styles.itemContainer}
          onPress={() => onSelectionChange(index)}
        >
          <View style={styles.itemContent}>
            <Text
              style={[
                styles.itemText,
                {
                  color: theme.colors.onBackground,
                },
              ]}
            >
              {item}
            </Text>

            {selection === index && (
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
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    width: '100%',
  },
  itemContainer: {
    flex: 1,
  },
  itemContent: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingVertical: verticalScale(6),
  },
  itemText: {
    fontFamily: 'DMSans-Regular',
    fontSize: moderateScale(12),
  },
  underline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: verticalScale(2),
  },
});

export default UnderlineSegmentedPicker;
