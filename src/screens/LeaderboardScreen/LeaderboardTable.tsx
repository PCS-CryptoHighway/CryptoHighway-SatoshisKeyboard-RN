import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
const GoldRank = require('../../assets/images/goldRank.png');
const SilverRank = require('../../assets/images/silverRank.png');
const BronzeRank = require('../../assets/images/bronzeRank.png');
const IronRank = require('../../assets/images/ironRank.png');
import {
  LeaderboardEntry,
  LeaderboardPeriod,
  LeaderboardTitle,
  LFALeaderboardEntry,
} from '../../services/leaderboard/leaderboard.types';
import { useLeaderboard } from '../../hook/leaderboard/leaderboard.hook';
import { useMemo, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumberShort } from '../../utils/price';

type LeaderboardTableProps = {
  title: LeaderboardTitle;
  period: LeaderboardPeriod;
};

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

const formatScore = (
  item: LeaderboardEntry | LFALeaderboardEntry,
  title: LeaderboardTitle,
): string => {
  const score = item.score;
  console.log('[LeaderboardTable] Formatting score:', {
    score,
    title,
    item,
  });
  const numValue = parseFloat(score);

  if (isNaN(numValue)) return score;

  if (title === 'market') {
    return `%${numValue.toFixed(2)}`;
  }

  if (title === 'wallet') {
    const formatted = formatNumberShort(numValue);
    return `$${formatted}`;
  }

  if (title === 'lfa') {
    if ('mr' in item) {
      return `${formatNumberShort(numValue)}(MR ${parseFloat(item.mr).toFixed(
        2,
      )})`;
    }
  }

  return score;
};

const LeaderboardTable = ({ title, period }: LeaderboardTableProps) => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    refetch,
    isRefetching,
  } = useLeaderboard<LeaderboardEntry | LFALeaderboardEntry>(title, period);

  console.log('[LeaderboardTable] Hook state:', {
    title,
    period,
    isLoading,
    isRefetching,
    isFetchingNextPage,
    hasNextPage,
    hasData: !!data,
    pagesCount: data?.pages?.length ?? 0,
    rawData: data,
  });

  const entries = useMemo<LeaderboardEntry[]>(() => {
    const result = data?.pages.flatMap(page => page.data) ?? [];
    console.log('[LeaderboardTable] Computed entries:', {
      pagesCount: data?.pages?.length ?? 0,
      entriesLength: result.length,
      entries: result,
      pagesData: data?.pages?.map((page, idx) => ({
        pageIndex: idx,
        dataLength: page.data?.length ?? 0,
        data: page.data,
        cursor: page.cursor,
      })),
    });
    return result;
  }, [data]);

  useEffect(() => {
    console.log('[LeaderboardTable] Entries changed:', {
      title,
      period,
      entriesLength: entries.length,
      entries,
      isLoading,
    });
  }, [entries, title, period, isLoading]);

  const handleRefresh = useCallback(() => {
    console.log('[LeaderboardTable] Refreshing...');
    refetch();
  }, [refetch]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const renderItem = useCallback(
    ({
      item,
      index,
    }: {
      item: LeaderboardEntry | LFALeaderboardEntry;
      index: number;
    }) => (
      <View style={[styles.rankRow]}>
        <View style={styles.leftCol}>
          <View style={styles.rankImageContainer}>
            <Image source={getRankImage(index + 1)} style={styles.rankImage} />
            <Text
              style={[styles.rankNumber, { color: theme.colors.onBackground }]}
            >
              {index + 1}
            </Text>
          </View>
        </View>
        <View style={styles.centerCol}>
          <View style={styles.userInfoContainer}>
            {item.avatarUrl ? (
              <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
            ) : (
              <View
                style={[
                  styles.avatar,
                  { backgroundColor: theme.colors.surfaceVariant2 },
                ]}
              />
            )}
            <Text
              style={[styles.rankText, { color: theme.colors.onBackground }]}
              numberOfLines={1}
            >
              {item.username}
            </Text>
          </View>
        </View>
        <View style={styles.rightCol}>
          <Text style={[styles.rankText, { color: theme.colors.onBackground }]}>
            {formatScore(item, title)}
          </Text>
        </View>
      </View>
    ),
    [
      entries.length,
      theme.colors.onBackground,
      theme.colors.surfaceVariant2,
      title,
    ],
  );

  return (
    <View style={styles.root}>
      <View style={styles.headerContainer}>
        <View style={styles.headerLeftCol}>
          <Text
            style={[styles.headerTitle, { color: theme.colors.text.muted }]}
          >
            {t('leaderboard.table.rank')}
          </Text>
        </View>
        <View style={styles.headerCenterCol}>
          <Text
            style={[styles.headerTitle, { color: theme.colors.text.muted }]}
          >
            {t('leaderboard.table.username')}
          </Text>
        </View>
        <View style={styles.headerRightCol}>
          <Text
            style={[styles.headerTitle, { color: theme.colors.text.muted }]}
          >
            {t('leaderboard.table.score')}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.container,
        ]}
      >
        <FlatList
          data={entries}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          style={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching && !isLoading}
              onRefresh={handleRefresh}
              tintColor={theme.colors.primary}
            />
          }
          ListEmptyComponent={
            isLoading ? (
              <View style={styles.emptyState}>
                <ActivityIndicator color={theme.colors.primary} />
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text
                  style={[styles.rankText, { color: theme.colors.text.muted }]}
                >
                  {t('leaderboard.table.empty')}
                </Text>
              </View>
            )
          }
          onEndReachedThreshold={0.4}
          onEndReached={handleLoadMore}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={styles.footer}>
                <ActivityIndicator color={theme.colors.primary} />
              </View>
            ) : null
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
};

export default LeaderboardTable;

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: horizontalScale(16),
  },
  container: {
    borderRadius: moderateScale(12),
  },
  list: {
    maxHeight: verticalScale(498),
  },
  // --- ITEM STYLES ---
  leftCol: {
    width: '33%', // User requested 33% (3ün1i)
    alignItems: 'flex-start',
  },
  centerCol: {
    flex: 1, // Fills remaining space
    paddingHorizontal: horizontalScale(8),
    alignItems: 'flex-start',
  },
  rightCol: {
    // Auto width (no flex, no fixed width)
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },

  // --- HEADER STYLES (3 Equal Parts) ---
  headerLeftCol: {
    flex: 1,
    alignItems: 'flex-start',
  },
  headerCenterCol: {
    flex: 1,
    paddingHorizontal: horizontalScale(8),
    alignItems: 'center',
  },
  headerRightCol: {
    flex: 1,
    alignItems: 'flex-end',
  },
  
  headerContainer: {
    flexDirection: 'row',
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
    paddingVertical: verticalScale(8),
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
    columnGap: horizontalScale(4),
  },
  avatar: {
    width: verticalScale(20),
    height: verticalScale(20),
    borderRadius: verticalScale(16),
  },
  emptyState: {
    height: verticalScale(120),
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingVertical: verticalScale(12),
  },
});
