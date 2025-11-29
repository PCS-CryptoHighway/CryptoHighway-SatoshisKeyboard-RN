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

const formatScore = (score: string, title: LeaderboardTitle): string => {
  const numValue = parseFloat(score);
  
  if (isNaN(numValue)) {
    return score; // Eğer parse edilemezse olduğu gibi döndür
  }

  if (title === 'market') {
    // Market için yüzdelik format: %5.20
    return `%${numValue.toFixed(2)}`;
  } else if (title === 'wallet') {
    // Wallet için USD formatı + kısaltma: $100.50 veya $1.2K, $5.3M gibi
    const formatted = formatNumberShort(numValue);
    return `$${formatted}`;
  }
  
  // Diğer title'lar için olduğu gibi döndür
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
  } = useLeaderboard(title, period);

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
    ({ item, index }: { item: LeaderboardEntry; index: number }) => (
      <View
        style={[
          styles.rankRow,
          index === 0 && styles.firstRankRow,
          index === entries.length - 1 && styles.lastRankRow,
        ]}
      >
        <View style={styles.rankImageContainer}>
          <Image source={getRankImage(index + 1)} style={styles.rankImage} />
          <Text
            style={[styles.rankNumber, { color: theme.colors.onBackground }]}
          >
            {index + 1}
          </Text>
        </View>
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
        <Text style={[styles.rankText, { color: theme.colors.onBackground }]}>
          {formatScore(item.score, title)}
        </Text>
      </View>
    ),
    [entries.length, theme.colors.onBackground, theme.colors.surfaceVariant2, title],
  );

  return (
    <View>
      <View style={styles.headerContainer}>
        <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
          {t('leaderboard.table.rank')}
        </Text>
        <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
          {t('leaderboard.table.username')}
        </Text>
        <Text style={[styles.headerTitle, { color: theme.colors.text.muted }]}>
          {t('leaderboard.table.score')}
        </Text>
      </View>

      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.surfaceVariant2 },
        ]}
      >
        <FlatList
          data={entries}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingBottom: verticalScale(16),
          }}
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
  container: {
    marginHorizontal: horizontalScale(16),
    borderRadius: moderateScale(12),
  },
  list: {
    maxHeight: verticalScale(498),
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
  emptyState: {
    height: verticalScale(120),
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingVertical: verticalScale(12),
  },
});
