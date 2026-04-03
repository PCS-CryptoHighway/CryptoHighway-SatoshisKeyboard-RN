import React, { memo, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Image,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { horizontalScale, moderateScale, verticalScale } from '../../../../../utils/metrics';
import { useSignalLeaderboard } from '../hooks/signal.hook';
import { useAuthStore } from '../../../../../store/authStore';
import {
  SignalLeaderboardType,
  SignalLeaderboardEntry,
} from '../services/signal.types';
import { SheetAPI } from '../../../../../store/sheetStore';

const RANK_IMAGES: Record<number, any> = {
  1: require('../../../../../assets/images/goldRank.png'),
  2: require('../../../../../assets/images/silverRank.png'),
  3: require('../../../../../assets/images/bronzeRank.png'),
};

type TabType = SignalLeaderboardType;

type Props = {
  sheetId: string;
};

const SignalLeaderboardSheet = ({ sheetId }: Props) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>('streak');
  const userId = useAuthStore(state => state.user?.uid);
  const { data: leaderboardData, isLoading } = useSignalLeaderboard(activeTab);

  const entries = leaderboardData?.data ?? [];
  const userRank = leaderboardData?.userRank;
  const userInTop = useMemo(
    () => entries.some(e => e.userId === userId),
    [entries, userId],
  );

  const renderRank = useCallback((rank: number) => {
    const rankImage = RANK_IMAGES[rank];
    if (rankImage) {
      return (
        <Image
          source={rankImage}
          style={styles.rankImage}
          resizeMode="contain"
        />
      );
    }
    return <Text style={styles.rankNumber}>{rank}</Text>;
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: SignalLeaderboardEntry }) => {
      const isCurrentUser = item.userId === userId;
      return (
        <View
          style={[styles.row, isCurrentUser && styles.rowHighlight]}
        >
          <View style={styles.rankContainer}>{renderRank(item.rank)}</View>
          <View style={styles.avatarContainer}>
            {item.avatarUrl ? (
              <Image
                source={{ uri: item.avatarUrl }}
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]} />
            )}
          </View>
          <Text style={styles.username} numberOfLines={1}>
            {item.username ?? 'Anonymous'}
          </Text>
          <Text style={styles.value}>{item.value}</Text>
        </View>
      );
    },
    [userId, renderRank],
  );

  const keyExtractor = useCallback(
    (item: SignalLeaderboardEntry) => `${item.userId}-${item.rank}`,
    [],
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>{t('signal.leaderboard.title')}</Text>
        <Pressable
          onPress={() => SheetAPI.close(sheetId)}
          hitSlop={12}
        >
          <Text style={styles.closeButton}>✕</Text>
        </Pressable>
      </View>

      {/* Tab picker */}
      <View style={styles.tabContainer}>
        {(['streak', 'executions'] as TabType[]).map(tab => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.tabTextActive,
              ]}
            >
              {t(`signal.leaderboard.${tab}`)}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* List */}
      <FlatList
        data={entries}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
      />

      {/* User rank footer */}
      {!userInTop && userRank && (
        <View style={styles.footer}>
          <View style={styles.footerDivider} />
          <View style={styles.footerContent}>
            <Text style={styles.footerLabel}>
              {t('signal.leaderboard.yourRank')}
            </Text>
            <Text style={styles.footerRank}>#{userRank.rank}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default memo(SignalLeaderboardSheet);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: verticalScale(8),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(12),
  },
  title: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(18),
    color: '#FFFFFF',
  },
  closeButton: {
    fontSize: moderateScale(20),
    color: '#FFFFFF80',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: horizontalScale(16),
    backgroundColor: '#00000033',
    borderRadius: moderateScale(32),
    padding: verticalScale(4),
    marginBottom: verticalScale(12),
  },
  tab: {
    flex: 1,
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    borderRadius: moderateScale(32),
  },
  tabActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
    color: '#FFFFFF66',
  },
  tabTextActive: {
    fontFamily: 'Inter-Bold',
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: horizontalScale(16),
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: horizontalScale(16),
  },
  rowHighlight: {
    backgroundColor: 'rgba(45, 212, 168, 0.15)',
    borderRadius: moderateScale(8),
  },
  rankContainer: {
    width: horizontalScale(28),
    alignItems: 'center',
  },
  rankImage: {
    width: moderateScale(28),
    height: moderateScale(28),
  },
  rankNumber: {
    fontFamily: 'DMSans-Bold',
    fontSize: moderateScale(14),
    color: '#FFFFFFB3',
  },
  avatarContainer: {
    marginLeft: horizontalScale(12),
  },
  avatar: {
    width: moderateScale(30),
    height: moderateScale(30),
    borderRadius: moderateScale(15),
  },
  avatarPlaceholder: {
    backgroundColor: '#FFFFFF1A',
  },
  username: {
    flex: 1,
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(14),
    color: '#FFFFFF',
    marginLeft: horizontalScale(8),
  },
  value: {
    fontFamily: 'Inter-SemiBold',
    fontSize: moderateScale(15),
    color: '#2DD4A8',
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  footer: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(16),
  },
  footerDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: verticalScale(12),
  },
  footerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLabel: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(11),
    color: '#FFFFFF80',
  },
  footerRank: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    color: '#2DD4A8',
  },
});
