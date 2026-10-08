import i18n from '../../../../localization/i18n';
import { useTranslation } from 'react-i18next';
import React, { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';
import { LimitExpiryPreset } from '../../../TerminalScreen/store/terminalStore';
import useStyles from './styles';

interface ExpiryMenuItem {
  key: LimitExpiryPreset;
  labelKey:
    | 'limitOrder.never'
    | 'limitOrder.expiry10m'
    | 'limitOrder.expiry1h'
    | 'limitOrder.expiry1d'
    | 'limitOrder.expiry3d'
    | 'limitOrder.expiry7d'
    | 'limitOrder.expiryCustom';
}

const MENU_ITEMS: ExpiryMenuItem[] = [
  { key: 'never', labelKey: 'limitOrder.never' },
  { key: '10m', labelKey: 'limitOrder.expiry10m' },
  { key: '1h', labelKey: 'limitOrder.expiry1h' },
  { key: '1d', labelKey: 'limitOrder.expiry1d' },
  { key: '3d', labelKey: 'limitOrder.expiry3d' },
  { key: '7d', labelKey: 'limitOrder.expiry7d' },
  { key: 'custom', labelKey: 'limitOrder.expiryCustom' },
];

/** Human-readable label for a given preset key */
export const getExpiryLabel = (preset: LimitExpiryPreset): string => {
  const item = MENU_ITEMS.find(m => m.key === preset);
  return i18n.t(item?.labelKey ?? 'limitOrder.never');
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
  const { t } = useTranslation();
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
                {t(item.labelKey)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );
};

export default ExpiryDropdown;
