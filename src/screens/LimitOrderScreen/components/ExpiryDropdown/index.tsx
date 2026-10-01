import React, { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LimitExpiryPreset } from '../../../TerminalScreen/store/terminalStore';
import useStyles from './styles';

interface ExpiryMenuItem {
  key: LimitExpiryPreset;
  label: string;
}

const MENU_ITEMS: ExpiryMenuItem[] = [
  { key: 'never', label: 'Never' },
  { key: '10m', label: '10 Minutes' },
  { key: '1h', label: '1 Hour' },
  { key: '1d', label: '1 Day' },
  { key: '3d', label: '3 Days' },
  { key: '7d', label: '7 Days' },
  { key: 'custom', label: 'Custom' },
];

/** Human-readable label for a given preset key */
export const getExpiryLabel = (preset: LimitExpiryPreset): string => {
  const item = MENU_ITEMS.find(m => m.key === preset);
  return item?.label ?? 'Never';
};

interface ExpiryDropdownProps {
  visible: boolean;
  selected: LimitExpiryPreset;
  onSelect: (preset: LimitExpiryPreset) => void;
  onClose: () => void;
}

const ExpiryDropdown = ({
  visible,
  selected,
  onSelect,
  onClose,
}: ExpiryDropdownProps) => {
  const styles = useStyles();
  const handleSelect = useCallback(
    (key: LimitExpiryPreset) => {
      onSelect(key);
    },
    [onSelect],
  );

  if (!visible) return null;

  return (
    <>
      {/* Backdrop overlay to close on outside tap */}
      <Pressable style={styles.overlay} onPress={onClose} />

      <View style={styles.container}>
        {MENU_ITEMS.map(item => {
          const isSelected = item.key === selected;
          return (
            <Pressable
              key={item.key}
              style={styles.menuItem}
              onPress={() => handleSelect(item.key)}
            >
              <Text
                style={[
                  styles.menuItemText,
                  isSelected && styles.menuItemTextSelected,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
};

export default ExpiryDropdown;
