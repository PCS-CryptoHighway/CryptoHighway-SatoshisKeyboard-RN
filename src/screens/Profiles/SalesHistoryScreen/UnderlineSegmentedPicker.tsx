import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { moderateScale, verticalScale } from '../../../utils/metrics';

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
  const r = useRenk();
  const underlineColor = color || r('vurgu', K.cyan);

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
                  color: r('metin', K.white2),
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
    fontFamily: 'Inter-Regular',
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
