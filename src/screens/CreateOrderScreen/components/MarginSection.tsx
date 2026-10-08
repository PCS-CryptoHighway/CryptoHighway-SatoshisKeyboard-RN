import { useTranslation } from 'react-i18next';
import React, { useCallback } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import SliderControl from '../../../components/SliderControl';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { sanalKurEtiketi } from '../../../sk/para/kurAdi';
import { oranMetni, seciliParaDili } from '../../../sk/sayi/sayi';
import { useP1xGirdi } from '../../../sk/para/p1xGirdi';

const PRESET_PERCENTS = [25, 50, 75, 100];

type MarginSectionProps = {
  marginUsd: string;
  sliderValue: number;
  walletBalance: string;
  onMarginChange: (value: string) => void;
  onSliderChange: (percent: number) => void;
};

const MarginSection = ({
  marginUsd,
  sliderValue,
  walletBalance,
  onMarginChange,
  onSliderChange,
}: MarginSectionProps) => {
  const r = useRenk();
  const styles = useStyles();
  const { t } = useTranslation();
  // `marginUsd` P1X defteridir (Server `baseEnergy`; 100 P1X = $1): oyuncu sanal $
  // yazar ve okur, mağaza P1X kalır (`useP1xGirdi`). `walletBalance` hazır sanal $ metni.
  const girdi = useP1xGirdi(marginUsd, onMarginChange);
  const handlePreset = useCallback(
    (p: number) => onSliderChange(p),
    [onSliderChange],
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>{t('createOrder.margin')}</Text>
        <Text style={styles.balance}>
          {t('createOrder.balance', { balance: walletBalance })}
        </Text>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          {...girdi}
          style={styles.input}
          placeholderTextColor={r('solukIkincil', K.white40)}
          placeholder="0"
        />
        <Text style={styles.currency}>{sanalKurEtiketi()}</Text>
      </View>

      <View style={styles.sliderWrapper}>
        <SliderControl
          min={1}
          max={100}
          value={sliderValue}
          step={1}
          startLabel={oranMetni(1, seciliParaDili())}
          endLabel={oranMetni(100, seciliParaDili())}
          showHint
          hintFormatter={v => oranMetni(Math.round(v), seciliParaDili(), 0)}
          onChange={onSliderChange}
          fillColor={r('vurgu', K.cyan)}
        />
      </View>

      <View style={styles.percentsRow}>
        {PRESET_PERCENTS.map(p => {
          const isActive = sliderValue === p;
          return (
            <Pressable
              key={p}
              onPress={() => handlePreset(p)}
              style={[styles.percentBtn, isActive && styles.percentBtnActive]}
            >
              <Text
                style={[
                  styles.percentBtnText,
                  isActive && styles.percentBtnTextActive,
                ]}
              >
                {oranMetni(p, seciliParaDili())}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default React.memo(MarginSection);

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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(13),
    color: r('soluk', K.white60),
  },
  balance: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('solukIkincil', K.white40),
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(8),
  },
  input: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(22),
    color: r('metin', K.white),
    padding: 0,
  },
  currency: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: r('solukIkincil', K.white40),
  },
  sliderWrapper: {
    paddingHorizontal: horizontalScale(4),
  },
  percentsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: horizontalScale(6),
  },
  percentBtn: {
    flex: 1,
    paddingVertical: verticalScale(5),
    alignItems: 'center',
    borderRadius: moderateScale(6),
    backgroundColor: r('girdi', K.white5),
  },
  percentBtnActive: {
    backgroundColor: r('vurgu', K.cyan10, 0.1),
    borderWidth: 1,
    borderColor: r('vurgu', K.cyan20, 0.2),
  },
  percentBtnText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: r('solukIkincil', K.white40),
  },
  percentBtnTextActive: {
    color: r('vurgu', K.cyan),
  },
}));
