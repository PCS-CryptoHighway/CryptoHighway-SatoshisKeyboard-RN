import { useTranslation } from 'react-i18next';
import React from 'react';
import { View, Text } from 'react-native';
import SliderControl from '../../../components/SliderControl';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { kaldiracTamMetni, seciliParaDili } from '../../../sk/sayi/sayi';

type LeverageSectionProps = {
  leverage: number;
  onChange: (value: number) => void;
};

const LeverageSection = ({ leverage, onChange }: LeverageSectionProps) => {
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{t('createOrder.leverage')}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{leverage}x</Text>
        </View>
      </View>
      <View style={styles.sliderWrapper}>
        <SliderControl
          min={1}
          max={1000}
          value={leverage}
          step={1}
          startLabel="1x"
          endLabel="1000x"
          showHint
          hintFormatter={v => kaldiracTamMetni(Math.round(v), seciliParaDili())}
          onChange={onChange}
          fillColor={r('vurgu', K.cyan)}
        />
      </View>
    </View>
  );
};

export default React.memo(LeverageSection);

const useStyles = ekranStili(r => ({
  container: {
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    backgroundColor: r('kart', K.black20),
    borderRadius: moderateScale(16),
    gap: verticalScale(12),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: r('soluk', K.white60),
  },
  badge: {
    paddingHorizontal: horizontalScale(10),
    paddingVertical: verticalScale(3),
    borderRadius: moderateScale(8),
    backgroundColor: r('vurgu', K.cyan10, 0.1),
    borderWidth: 1,
    borderColor: r('vurgu', K.cyan20, 0.2),
  },
  badgeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(13),
    color: r('vurgu', K.cyan),
  },
  sliderWrapper: {
    paddingHorizontal: horizontalScale(4),
  },
}));
