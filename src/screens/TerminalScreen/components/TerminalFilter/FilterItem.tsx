import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../../../../theme/colors';
import { moderateScale, verticalScale } from '../../../../utils/metrics';
import { TerminalFilterItem } from '../../services/terminalModule.service';
import GradientText from '../../../../components/GradientText';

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
      {active ? (
        <GradientText
          color={['#20FFEA', '#B5E3A3']}
          fontSize={moderateScale(11)}
          fontFamily="Inter-SemiBold"
        >
          {t(item.labelKey)}
        </GradientText>
      ) : (
        <Text style={styles.label}>{t(item.labelKey)}</Text>
      )}
    </Pressable>
  );
};

export default React.memo(FilterItem);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderRadius: moderateScale(8),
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
