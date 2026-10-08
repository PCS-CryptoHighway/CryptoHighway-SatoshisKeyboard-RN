import { useTranslation } from 'react-i18next';
import React, { useCallback } from 'react';
import { View } from 'react-native';
import { useTerminalStore } from '../../../TerminalScreen/store/terminalStore';
import TimeWheelPicker from '../TimeWheelPicker';
import styles from './styles';

const CustomExpiryPicker = () => {
  const { t } = useTranslation();
  const days = useTerminalStore(s => s.customExpiryDays);
  const hours = useTerminalStore(s => s.customExpiryHours);
  const minutes = useTerminalStore(s => s.customExpiryMinutes);
  const setDays = useTerminalStore(s => s.setCustomExpiryDays);
  const setHours = useTerminalStore(s => s.setCustomExpiryHours);
  const setMinutes = useTerminalStore(s => s.setCustomExpiryMinutes);

  const handleDaysChange = useCallback((v: number) => setDays(v), [setDays]);
  const handleHoursChange = useCallback((v: number) => setHours(v), [setHours]);
  const handleMinutesChange = useCallback(
    (v: number) => setMinutes(v),
    [setMinutes],
  );

  return (
    <View style={styles.container}>
      <TimeWheelPicker
        min={0}
        max={365}
        value={days}
        label={t('limitOrder.unitDays')}
        onChange={handleDaysChange}
      />
      <TimeWheelPicker
        min={0}
        max={23}
        value={hours}
        label={t('limitOrder.unitHours')}
        onChange={handleHoursChange}
      />
      <TimeWheelPicker
        min={0}
        max={59}
        value={minutes}
        label={t('limitOrder.unitMin')}
        onChange={handleMinutesChange}
      />
    </View>
  );
};

export default React.memo(CustomExpiryPicker);
