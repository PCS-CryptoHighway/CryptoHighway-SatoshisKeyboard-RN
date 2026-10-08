import React, { useMemo } from 'react';
import { View } from 'react-native';
import { Text } from '../../sk/harf/Metin';
import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useUserLfaStats } from '../../hook/LFA/lfa.hook';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { ekranStili, useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import { formatNumberShort } from '../../utils/price';

const GradientText = ({
  colors,
  text,
  style,
}: {
  colors: string[];
  text: string;
  style?: any;
}) => {
  return (
    <MaskedView
      maskElement={
        <Text style={[style, { backgroundColor: 'transparent' }]}>{text}</Text>
      }
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={[style, { opacity: 0 }]}>{text}</Text>
      </LinearGradient>
    </MaskedView>
  );
};

const LFAStats = () => {
  const r = useRenk();
  const styles = useStyles();
  const { data } = useUserLfaStats();

  const bestRank = useMemo(() => data?.best?.rank ?? '-', [data]);
  const bestScore = useMemo(() => data?.best?.score ?? '-', [data]);
  const lastRank = useMemo(() => data?.last?.rank ?? '-', [data]);
  const lastScore = useMemo(() => data?.last?.score ?? '-', [data]);

  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.sparkleIcon}>✨</Text>
        <GradientText
          colors={[
            r('kimlik', K.lfaGold),
            r('kimlik', K.lfaEmerald),
            r('kimlik', K.lfaGold),
          ]}
          text={t('lfa.stats.title')}
          style={styles.title}
        />
        <Text style={styles.sparkleIcon}>✨</Text>
      </View>
      <LinearGradient
        colors={[
          'transparent',
          r('kimlik', K.lfaGold),
          r('kimlik', K.lfaEmerald),
          r('kimlik', K.lfaGold),
          'transparent',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientDivider}
      />

      <View style={styles.content}>
        <View style={styles.leftContent}>
          <StatItem
            rank={bestRank}
            value={bestScore}
            title={t('lfa.stats.best')}
            colors={[
              r('kimlik', K.neonBlue),
              r('kimlik', K.neonBlue3),
              r('kimlik', K.neonBlue4),
            ]}
            isBest={true}
          />
          <StatItem
            rank={lastRank}
            value={lastScore}
            title={t('lfa.stats.last')}
            colors={[
              r('kimlik', K.purpleStart),
              r('kimlik', K.purpleMid),
              r('kimlik', K.purpleEnd),
            ]}
            isBest={false}
          />
        </View>

        <View style={styles.rightContent}>
          <Text style={styles.rightContentText}>{t('lfa.stats.text')}</Text>
        </View>
      </View>
    </View>
  );
};

const StatItem = ({
  rank,
  value,
  title,
  colors,
  isBest,
}: {
  rank: string;
  value: string;
  title: string;
  colors: string[];
  isBest: boolean;
}) => {
  const styles = useStyles();
  return (
    <View style={styles.statItemContainer}>
      <GradientText text={title} colors={colors} style={styles.statItemTitle} />

      <View style={styles.statItem}>
        {isBest ? <SunCorner /> : null}
        <GradientText
          text={'#' + rank}
          colors={colors}
          style={styles.statItemText}
        />
        <GradientText
          text={formatNumberShort(value)}
          colors={colors}
          style={styles.statItemText}
        />
      </View>
    </View>
  );
};

const SunCorner = () => {
  const r = useRenk();
  const styles = useStyles();
  return (
    <View pointerEvents="none" style={styles.sunClip}>
      <LinearGradient
        colors={[r('kimlik', K.hFBBF24), r('kimlik', K.lfaAmber)]}
        start={{ x: 0.2, y: 0.2 }}
        end={{ x: 1, y: 1 }}
        style={styles.sun}
      />
    </View>
  );
};

export default LFAStats;

const useStyles = ekranStili(r => ({
  container: {
    padding: moderateScale(8),
    width: '100%',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
  },
  sparkleIcon: {
    fontSize: moderateScale(12),
    marginHorizontal: horizontalScale(4),
  },
  gradientDivider: {
    width: '60%',
    height: 1,
    alignSelf: 'center' as const,
    marginTop: verticalScale(4),
    borderRadius: 100,
  },
  statItemContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  statItemTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
  },
  statItem: {
    height: verticalScale(50),
    width: horizontalScale(50),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: r('cizgi', K.neonBlue2Alpha),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  statItemText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(16),
    width: '100%',
  },
  leftContent: {
    flexDirection: 'row',
    gap: horizontalScale(8),
  },
  rightContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightContentText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(16),
    color: r('metin', K.white),
    textAlign: 'center',
  },
  sunClip: {
    position: 'absolute',
    top: moderateScale(-10),
    right: moderateScale(-10),
    borderRadius: 999,
  },

  sun: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderRadius: 999,
    shadowColor: r('golge', K.hFBBF24),
    elevation: 20,
  },
}));
