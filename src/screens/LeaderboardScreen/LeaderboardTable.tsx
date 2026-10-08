import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { ekranStili, useRenk } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';
import FastImage from '@d11/react-native-fast-image';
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
import { useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { IMAGES } from '../../constants/images';
import { kisaSayiMetni, seciliParaDili, yuzdeSabit } from '../../sk/sayi/sayi';
import { SifirYasasi } from '../../sk/sifir/sifir';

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

/**
 * iOS `LeaderBoardListView.skorMetni` aynası — tahta başına tek biçim.
 * market: PnL yüzdesi, 0 gerçek değerdir ve kalır · mindleague: duruş sayısı,
 * taban 1 (`TrueMind.floor1`; ZeroLaw değil) · lfa (combo) · streak (gün):
 * kısa sayı, sıfırda ZeroLaw sözü (`count(formatted:)`).
 */
export const skorMetni = (score: string, title: LeaderboardTitle): string => {
  const dil = seciliParaDili();
  const numValue = parseFloat(score);
  switch (title) {
    case 'market':
      return isNaN(numValue) ? score : yuzdeSabit(numValue, dil);
    case 'mindleague': {
      const rakam = parseInt(score.replace(/[^0-9]/g, ''), 10);
      return String(Math.max(1, isNaN(rakam) ? 1 : rakam));
    }
    case 'lfa':
    case 'streak':
      return SifirYasasi.countFormatted(isNaN(numValue) ? score : kisaSayiMetni(numValue, dil));
  }
};

const formatScore = (
  item: LeaderboardEntry | LFALeaderboardEntry,
  title: LeaderboardTitle,
): string => skorMetni(item.score, title);

const LeaderboardTable = ({ title, period }: LeaderboardTableProps) => {
  const r = useRenk();
  const styles = useStyles();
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



  const entries = useMemo<LeaderboardEntry[]>(() => {
    return data?.pages.flatMap(page => page.data) ?? [];
  }, [data]);


  const handleRefresh = useCallback(() => {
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
    [title, entries.length, styles],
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
              tintColor={r('vurgu', K.cyan)}
            />
          }
          ListEmptyComponent={
            isLoading ? (
              <View style={styles.emptyState}>
                <ActivityIndicator color={r('vurgu', K.cyan)} />
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Text
                  style={[styles.rankText, { color: r('metinYumusak', K.textMutedDark) }]}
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
                <ActivityIndicator color={r('vurgu', K.cyan)} />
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

const useStyles = ekranStili(r => ({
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
    backgroundColor: r('cizgi', K.white5),
    marginTop: verticalScale(12),
  },
  centerCol: {
    flex: 1,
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
    color: r('soluk', K.white60),
  },
  rankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
    backgroundColor: r('kart', K.cardBg),
  },
  rankRowBorder: {
    borderTopWidth: 1,
    borderTopColor: r('cizgi', K.white5),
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
    color: r('metin', K.white),
  },
  usernameText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    color: r('solukIkincil', K.white40),
  },
  score: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
    color: r('vurgu', K.cyan),
  },
  rankText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: r('metin', K.white),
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
}));
