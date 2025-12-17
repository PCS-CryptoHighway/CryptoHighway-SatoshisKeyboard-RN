import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import { useTranslation } from 'react-i18next';
import { useUserLfaStats } from '../../hook/LFA/lfa.hook';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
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
  const { data } = useUserLfaStats();

  const bestRank = useMemo(() => data?.best?.rank ?? '-', [data]);
  const bestScore = useMemo(() => data?.best?.score ?? '-', [data]);
  const lastRank = useMemo(() => data?.last?.rank ?? '-', [data]);
  const lastScore = useMemo(() => data?.last?.score ?? '-', [data]);

  const { t } = useTranslation();
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text
          style={[styles.title, { color: theme.colors.onBackground + '5A' }]}
        >
          {t('lfa.stats.title')}
        </Text>
        <View
          style={[
            styles.divider,
            { backgroundColor: theme.colors.onBackground + '1A' },
          ]}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.leftContent}>
          <StatItem
            rank={bestRank}
            value={bestScore}
            title={t('lfa.stats.best')}
            colors={[COLORS.neonBlue, COLORS.neonBlue3, COLORS.neonBlue4]}
            isBest={true}
          />
          <StatItem
            rank={lastRank}
            value={lastScore}
            title={t('lfa.stats.last')}
            colors={[COLORS.purpleStart, COLORS.purpleMid, COLORS.purpleEnd]}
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
  return (
    <View pointerEvents="none" style={styles.sunClip}>
      <LinearGradient
        colors={['#FBBF24', '#F59E0B']}
        start={{ x: 0.2, y: 0.2 }}
        end={{ x: 1, y: 1 }}
        style={styles.sun}
      />
    </View>
  );
};

export default LFAStats;

const styles = StyleSheet.create({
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
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
    marginRight: horizontalScale(5),
  },
  divider: {
    flex: 1,
    height: 1,
    borderRadius: 100,
  },
  statItemContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: horizontalScale(4),
  },
  statItemTitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(12),
  },
  statItem: {
    height: verticalScale(50),
    width: horizontalScale(50),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: COLORS.neonBlue2Alpha,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  statItemText: {
    fontFamily: 'DMSans-Bold',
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
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(16),
    color: COLORS.white,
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
    shadowColor: '#FBBF24',
    elevation: 20,
  },
});
