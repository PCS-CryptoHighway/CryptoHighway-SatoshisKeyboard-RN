import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
import GoldRank from '../../assets/images/goldRank.png';
import SilverRank from '../../assets/images/silverRank.png';
import BronzeRank from '../../assets/images/bronzeRank.png';
import IronRank from '../../assets/images/ironRank.png';

interface LeaderboardItem {
  rank: number;
  username: string;
  score: string;
  avatarUrl: string;
}

interface LeaderboardTableProps {
  data?: LeaderboardItem[];
}

const LeaderboardTable = ({ data }: LeaderboardTableProps) => {
  const { theme } = useTheme();

  // Default data for demo
  const defaultData: LeaderboardItem[] = [
    {
      rank: 1,
      username: '@TheReader',
      score: '%20.54',
      avatarUrl: 'https://i.pravatar.cc/100?img=3',
    },
    {
      rank: 2,
      username: '@CryptoKing',
      score: '%18.32',
      avatarUrl: 'https://i.pravatar.cc/100?img=5',
    },
    {
      rank: 3,
      username: '@MoonWalker',
      score: '%15.67',
      avatarUrl: 'https://i.pravatar.cc/100?img=8',
    },
    {
      rank: 4,
      username: '@DiamondHands',
      score: '%12.45',
      avatarUrl: 'https://i.pravatar.cc/100?img=12',
    },
    {
      rank: 5,
      username: '@BullRunner',
      score: '%10.89',
      avatarUrl: 'https://i.pravatar.cc/100?img=15',
    },
    {
      rank: 6,
      username: '@HodlMaster',
      score: '%9.23',
      avatarUrl: 'https://i.pravatar.cc/100?img=20',
    },
    {
      rank: 6,
      username: '@HodlMaster',
      score: '%9.23',
      avatarUrl: 'https://i.pravatar.cc/100?img=20',
    },
    {
      rank: 7,
      username: '@HodlMaster',
      score: '%9.23',
      avatarUrl: 'https://i.pravatar.cc/100?img=20',
    },
    {
      rank: 8,
      username: '@HodlMaster',
      score: '%9.23',
      avatarUrl: 'https://i.pravatar.cc/100?img=20',
    },
    {
      rank: 9,
      username: '@HodlMaster',
      score: '%9.23',
      avatarUrl: 'https://i.pravatar.cc/100?img=20',
    },
  ];

  const items = data || defaultData;

  const getRankImage = (rank: number) => {
    switch (rank) {
      case 1:
        return GoldRank;
      case 2:
        return SilverRank;
      case 3:
        return BronzeRank;
      default:
        return IronRank;
    }
  };

  return (
    <View>
      {/* Header */}
      <View style={styles.headerContainer}>
        <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
          Rank
        </Text>
        <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
          Username
        </Text>
        <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
          Score
        </Text>
      </View>

      {/* Scrollable Content */}
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.surfaceVariant2 },
        ]}
      >
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          {/* Rank Rows */}
          {items.map((item, index) => (
            <View
              key={`${item.rank}-${index}`}
              style={[
                styles.rankRow,
                index === 0 && styles.firstRankRow,
                index === items.length - 1 && styles.lastRankRow,
              ]}
            >
              <View style={styles.rankImageContainer}>
                <Image
                  source={getRankImage(item.rank)}
                  style={styles.rankImage}
                />
                <Text
                  style={[
                    styles.rankNumber,
                    { color: theme.colors.onBackground },
                  ]}
                >
                  {item.rank}
                </Text>
              </View>
              <View style={styles.userInfoContainer}>
                <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
                <Text
                  style={[
                    styles.rankText,
                    { color: theme.colors.onBackground },
                  ]}
                >
                  {item.username}
                </Text>
              </View>
              <Text
                style={[styles.rankText, { color: theme.colors.onBackground }]}
              >
                {item.score}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
};

export default LeaderboardTable;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: horizontalScale(16),
    borderRadius: moderateScale(12),
  },
  scrollView: {
    height: verticalScale(498),
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: horizontalScale(32),
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  headerTitle: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  rankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: horizontalScale(32),
    marginTop: verticalScale(16),
  },
  firstRankRow: {
    marginTop: verticalScale(12),
  },
  lastRankRow: {
    marginBottom: verticalScale(16),
  },
  rankText: {
    fontFamily: 'DMSans-Medium',
    fontSize: moderateScale(14),
  },
  rankImageContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankImage: {
    zIndex: 0,
  },
  rankNumber: {
    position: 'absolute',
    zIndex: 1,
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: horizontalScale(8),
  },
  avatar: {
    width: verticalScale(24),
    height: verticalScale(24),
    borderRadius: verticalScale(16),
  },
});
