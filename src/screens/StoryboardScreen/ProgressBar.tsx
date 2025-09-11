// components/ProgressBar.tsx
import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import Spacer from '../../components/Spacer';

type ProgressBarProps = {
  percent: number | string; // "50" ya da 50
};

const ProgressBar: React.FC<ProgressBarProps> = ({ percent }) => {
  const { theme } = useTheme();

  const pct = useMemo(() => {
    const raw = typeof percent === 'string' ? parseFloat(percent) : percent;
    const n = Number.isFinite(raw as number) ? Number(raw) : 0;
    return Math.max(0, Math.min(100, n));
  }, [percent]);

  // %100: tek bar
  if (pct >= 100) {
    return (
      <View style={styles.row}>
        <View
          style={[
            styles.segment,
            { backgroundColor: theme.colors.primary, flex: 1 },
          ]}
        />
      </View>
    );
  }

  // %0–99: iki bar + 6px boşluk
  return (
    <View style={styles.row}>
      <View
        style={[
          styles.segment,
          { backgroundColor: theme.colors.primary, flex: pct },
        ]}
      />
      <Spacer width={horizontalScale(6)} />
      <View
        style={[
          styles.segment,
          {
            backgroundColor: theme.colors.onBackground,
            flex: 100 - pct,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    height: verticalScale(4),
  },
  segment: {
    height: verticalScale(4),
    borderRadius: 2,
  },
});

export default ProgressBar;
