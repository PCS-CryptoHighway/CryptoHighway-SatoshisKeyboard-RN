import React, { memo, useCallback } from 'react';
import { View, Text, Pressable } from 'react-native';
import { useTranslation } from 'react-i18next';
import { horizontalScale, moderateScale, verticalScale } from '../../../../../utils/metrics';
import { useSignalProgress } from '../hooks/signal.hook';
import { SheetAPI } from '../../../../../store/sheetStore';
import SignalLeaderboardSheet from './SignalLeaderboardSheet';
import { ekranStili } from '../../../../../sk/ekran/tema';
import { K } from '../../../../../sk/ekran/klasik';

const LEVEL_LABELS: Record<number, string> = {
  1: 'Bronze',
  2: 'Silver',
  3: 'Gold',
};

const StreakBar = () => {
  const { t } = useTranslation();
  const styles = useStyles();
  const { data: progress } = useSignalProgress();

  const openLeaderboard = useCallback(() => {
    SheetAPI.open(
      'custom',
      {
        render: (id: string) => <SignalLeaderboardSheet sheetId={id} />,
      },
      {
        snapPoints: ['70%'],
        allowBackdropClose: true,
        analyticsKey: 'signal-leaderboard',
      },
    );
  }, []);

  if (!progress) {
    return null;
  }

  const levelLabel = LEVEL_LABELS[progress.signalLevel] ?? t('signal.levelFallback', { level: progress.signalLevel });

  return (
    <Pressable onPress={openLeaderboard} style={styles.container}>
      <Text style={styles.flameIcon}>🔥</Text>
      <Text style={styles.streakText}>
        {t('signal.streak.days', { count: progress.currentStreak })}
      </Text>
      <View style={styles.levelBadge}>
        <Text style={styles.levelText}>{levelLabel}</Text>
      </View>
      <Text style={styles.xpText}>
        {t('signal.streak.xp', { xp: progress.signalXp })}
      </Text>
    </Pressable>
  );
};

export default memo(StreakBar);

const useStyles = ekranStili(r => ({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(14),
    paddingVertical: verticalScale(10),
    backgroundColor: r('kart', K.black20),
    borderRadius: moderateScale(12),
    gap: horizontalScale(8),
  },
  flameIcon: {
    fontSize: moderateScale(16),
  },
  streakText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: r('metin', K.white),
  },
  levelBadge: {
    backgroundColor: r('kimlik', K.aFFD700_15),
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(3),
    borderRadius: moderateScale(32),
  },
  levelText: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(10),
    color: r('altinMetin', K.lfaGold),
  },
  xpText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: r('soluk', K.hFFFFFF80),
  },
}));
