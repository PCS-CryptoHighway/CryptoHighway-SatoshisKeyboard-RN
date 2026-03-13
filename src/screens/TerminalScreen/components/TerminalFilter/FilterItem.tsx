import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../../components/Icon';
import { COLORS } from '../../../../theme/colors';
import { moderateScale, verticalScale } from '../../../../utils/metrics';
import { TerminalFilterItem } from '../../services/terminalModule.service';

type Props = {
  item: TerminalFilterItem;
  active: boolean;
  onPress: () => void;
};

const FilterItem = ({ item, active, onPress }: Props) => {
  const { t } = useTranslation();

  return (
    <Pressable
      style={[styles.container, active && styles.activeContainer]}
      onPress={onPress}
    >
      <Icon
        name={item.icon}
        size={12}
        fill="none"
        color={active ? COLORS.cyan : COLORS.white60}
      />
      <Text style={[styles.label, active && styles.activeLabel]}>
        {t(item.labelKey)}
      </Text>
    </Pressable>
  );
};

export default React.memo(FilterItem);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    height: verticalScale(28),
    flexDirection: 'row',
    gap: moderateScale(8),
  },
  activeContainer: {
    backgroundColor: COLORS.cyan10,
  },
  label: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    color: COLORS.white60,
  },
  activeLabel: {
    fontFamily: 'Inter-SemiBold',
    color: COLORS.cyan,
  },
});
