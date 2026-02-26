import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS } from '../../theme/colors';
import FastImage from '@d11/react-native-fast-image';
import { useTheme } from '../../providers/ThemeProvider/ThemeProvider';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../utils/metrics';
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
import { IMAGES } from '../../constants/images';

type LeaderboardTableProps = {
  title: LeaderboardTitle;
  period: LeaderboardPeriod;
};

const getRankImage = (rank: number) => {
  switch (rank) {
    case 1:
      return IMAGES.rank1;
    case 2:
      return IMAGES.rank2;
    case 3:
      return IMAGES.rank3;
    case 4:
      return IMAGES.rank4;
    case 5:
      return IMAGES.rank5;
    default:
      return IMAGES.rank;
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
    // LFA için score = combo, sadece formatla
    return formatNumberShort(numValue);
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
      <View
        style={[
          styles.rankRow,
          index > 0 && styles.rankRowBorder,
          index === 0 && styles.rankRowFirst,
          index === entries.length - 1 && styles.rankRowLast,
        ]}
      >
        <FastImage source={getRankImage(index + 1)} style={styles.rankImage} />
        <View style={styles.centerCol}>
          <View style={styles.userInfoContainer}>
            <FastImage
              source={{ uri: item.avatarUrl! }}
              style={styles.avatar}
            />
            <View style={styles.userTextContainer}>
              <Text style={styles.name} numberOfLines={1}>
                {item.name ?? item.username}
              </Text>
              <Text style={styles.usernameText} numberOfLines={1}>
                @{item.username}
              </Text>
            </View>
          </View>
        </View>
        <Text style={styles.score}>{formatScore(item, title)}</Text>
      </View>
    ),
    [title, entries.length],
  );

  return (
    <View style={styles.root}>
      <View style={styles.headerContainer}>
        <View style={styles.headerLeftCol}>
          <Text style={styles.headerTitle}>{t('leaderboard.table.rank')}</Text>
        </View>
        <View style={styles.headerCenterCol}>
          <Text style={styles.headerTitle}>
            {t('leaderboard.table.username')}
          </Text>
        </View>
        <View style={styles.headerRightCol}>
          <Text style={styles.headerTitle}>{t('leaderboard.table.score')}</Text>
        </View>
      </View>

      <View style={[styles.container]}>
        <FlatList
          data={entries}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          style={styles.flatList}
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
            ) : (
              <View style={styles.tableDivider} />
            )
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
    flex: 1,
    paddingBottom: verticalScale(16),
  },
  container: {
    flex: 1,
  },
  tableDivider: {
    height: verticalScale(1),
    width: '100%',
    backgroundColor: COLORS.white10,
    marginTop: verticalScale(12),
  },
  centerCol: {
    flex: 1, // Fills remaining space
    paddingLeft: horizontalScale(20),
    alignItems: 'flex-start',
  },
  headerLeftCol: {
    paddingLeft: horizontalScale(16),
    alignItems: 'flex-start',
  },
  headerCenterCol: {
    flex: 1,
    paddingLeft: horizontalScale(44),
  },
  headerRightCol: {
    alignItems: 'flex-end',
    paddingRight: horizontalScale(16),
  },

  headerContainer: {
    flexDirection: 'row',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  headerTitle: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: COLORS.white60,
  },
  rankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    backgroundColor: COLORS.black20,
  },
  rankRowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.white10,
  },
  rankRowFirst: {
    borderTopLeftRadius: moderateScale(16),
    borderTopRightRadius: moderateScale(16),
  },
  rankRowLast: {
    borderBottomLeftRadius: moderateScale(16),
    borderBottomRightRadius: moderateScale(16),
  },
  userTextContainer: {
    flex: 1,
  },
  name: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: COLORS.white,
  },
  usernameText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: COLORS.white40,
  },
  score: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
    color: COLORS.cyan,
  },
  rankText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: COLORS.white,
  },
  rankImage: {
    height: horizontalScale(28),
    width: horizontalScale(28),
  },
  rankNumber: {
    position: 'absolute',
    zIndex: 1,
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: horizontalScale(12),
  },
  avatar: {
    width: horizontalScale(32),
    height: horizontalScale(32),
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
  flatList: {
    flex: 1,
  },
});
