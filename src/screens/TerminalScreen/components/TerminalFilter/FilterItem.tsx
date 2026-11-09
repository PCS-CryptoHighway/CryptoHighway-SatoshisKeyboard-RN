import React from 'react';
import { Pressable, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { ekranStili, useRenk } from '../../../../sk/ekran/tema';
import { K } from '../../../../sk/ekran/klasik';
import { moderateScale, verticalScale, dokunmaPayi } from '../../../../utils/metrics';
import { TerminalFilterItem } from '../../services/terminalModule.service';
import GradientText from '../../../../components/GradientText';

type Props = {
  item: TerminalFilterItem;
  active: boolean;
  onPress: () => void;
};

const FilterItem = ({ item, active, onPress }: Props) => {
  const { t } = useTranslation();
  const r = useRenk();
  const styles = useStyles();

  return (
    <Pressable
      hitSlop={dokunmaPayi(verticalScale(28))}
      style={[styles.container, active && styles.activeContainer]}
      onPress={onPress}
    >
      {active ? (
        <GradientText
          color={[r('vurgu', K.cyan), r('vurgu', K.hB5E3A3)]}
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

const useStyles = ekranStili(r => ({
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
    backgroundColor: r('vurgu', K.cyan10, 0.1),
  },
  label: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Regular',
    color: r('soluk', K.white60),
  },
  activeLabel: {
    fontFamily: 'Inter-SemiBold',
    color: r('vurgu', K.cyan),
  },
}));
