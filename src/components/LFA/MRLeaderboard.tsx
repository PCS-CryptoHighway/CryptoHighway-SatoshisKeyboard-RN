import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from '../../sk/harf/Metin';
import { buyukHarf } from '../../sk/harf/harf';
import { useTranslation } from 'react-i18next';
import MaskedView from '@react-native-masked-view/masked-view';
import LinearGradient from 'react-native-linear-gradient';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import { COLORS } from '../../theme/colors';

// ── Rank Config ──────────────────────────────────────────────
type RankConfig = {
  gradient: string[];
  glowColor: string;
  glowOpacity: number;
};

const getRankConfig = (rank: number): RankConfig => {
  if (rank === 1) {
    return {
      gradient: ['#FBBF24', '#FCD34D', '#F59E0B'],
      glowColor: 'rgba(251, 191, 36, 0.6)',
      glowOpacity: 0.6,
    };
  }
  if (rank === 2) {
    return {
      gradient: ['#A855F7', '#C084FC', '#9333EA'],
      glowColor: 'rgba(168, 85, 247, 0.5)',
      glowOpacity: 0.5,
    };
  }
  if (rank === 3) {
    return {
      gradient: ['#6366F1', '#60A5FA', '#4F46E5'],
      glowColor: 'rgba(99, 102, 241, 0.4)',
      glowOpacity: 0.4,
    };
  }
  return {
    gradient: ['#22D3EE', '#A855F7'],
    glowColor: 'rgba(34, 211, 238, 0.3)',
    glowOpacity: 0.3,
  };
};

// ── Score Card ────────────────────────────────────────────────
type ScoreCardProps = {
  rank: number;
  username: string;
  score: number;
};

const ScoreCard: React.FC<ScoreCardProps> = ({ rank, username, score }) => {
  const config = getRankConfig(rank);

  return (
    <View
      style={[
        styles.card,
        {
          shadowColor: config.glowColor,
          shadowOpacity: config.glowOpacity,
        },
      ]}
    >
      {/* Left gradient accent */}
      <LinearGradient
        colors={config.gradient}
        style={styles.cardAccent}
      />

      {/* Rank */}
      <MaskedView
        maskElement={
          <Text style={[styles.rankText, { backgroundColor: 'transparent' }]}>
            #{rank}
          </Text>
        }
      >
        <LinearGradient
          colors={config.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={[styles.rankText, { opacity: 0 }]}>#{rank}</Text>
        </LinearGradient>
      </MaskedView>

      {/* User */}
      <Text style={styles.username} numberOfLines={1}>
        {username}
      </Text>

      {/* Score */}
      <MaskedView
        maskElement={
          <Text style={[styles.scoreText, { backgroundColor: 'transparent' }]}>
            {score.toLocaleString()}
          </Text>
        }
      >
        <LinearGradient
          colors={config.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={[styles.scoreText, { opacity: 0 }]}>
            {score.toLocaleString()}
          </Text>
        </LinearGradient>
      </MaskedView>

      {/* Grid overlay for top 3 */}
      {rank <= 3 && <View style={styles.gridOverlay} />}
    </View>
  );
};

// ── Main Component ───────────────────────────────────────────
type LeaderboardEntry = {
  rank: number;
  username: string;
  score: number;
};

type MRLeaderboardProps = {
  entries: LeaderboardEntry[];
};

const MRLeaderboard: React.FC<MRLeaderboardProps> = ({ entries }) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{buyukHarf(t('lfa.mr.leaderboardTitle'), 'dil')}</Text>
      {entries.map(entry => (
        <ScoreCard
          key={entry.rank}
          rank={entry.rank}
          username={entry.username}
          score={entry.score}
        />
      ))}
    </View>
  );
};

export default MRLeaderboard;

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: verticalScale(6),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(12),
    color: COLORS.lfaGold,
    // büyük harf çağrı yerinde: buyukHarf(…, 'dil' | 'kod') (KARAR 110 e)
    letterSpacing: 1,
    marginBottom: verticalScale(4),
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: moderateScale(8),
    paddingVertical: verticalScale(10),
    paddingHorizontal: horizontalScale(12),
    gap: horizontalScale(10),
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 2,
  },
  rankText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
    minWidth: horizontalScale(30),
  },
  username: {
    flex: 1,
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(12),
    color: COLORS.white,
  },
  scoreText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
  },
  gridOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.05,
    backgroundColor: 'transparent',
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.3)',
  },
});
