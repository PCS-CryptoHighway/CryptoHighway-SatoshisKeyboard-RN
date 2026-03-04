import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface PixelToggleProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  disabled?: boolean;
}

function PixelToggle<T extends string>({
  options,
  value,
  onChange,
  disabled = false,
}: PixelToggleProps<T>) {
  return (
    <View style={[styles.container, disabled && styles.disabled]}>
      {options.map(option => {
        const active = option === value;
        return (
          <Pressable
            key={option}
            onPress={() => onChange(option)}
            disabled={disabled}
            style={[styles.option, active && styles.activeOption]}
          >
            <Text style={[styles.optionText, active && styles.activeOptionText]}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default PixelToggle;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderWidth: 2,
    borderColor: '#1d5f2e',
    backgroundColor: '#041108',
  },
  disabled: {
    opacity: 0.45,
  },
  option: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1,
    borderRightColor: '#0f2b16',
  },
  activeOption: {
    backgroundColor: '#0a2b12',
  },
  optionText: {
    color: '#78c98b',
    fontFamily: 'monospace',
    fontSize: 12,
    letterSpacing: 1,
  },
  activeOptionText: {
    color: '#adff2f',
    fontWeight: '700',
  },
});
