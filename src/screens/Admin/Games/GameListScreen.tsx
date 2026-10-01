import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  RefreshControl,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  deleteGame,
  getGames,
} from '../../../services/admin/catalogManagement/catalogManagement.service';
import { AdminGame } from '../../../services/admin/catalogManagement/catalogManagement.types';
import {
  AdminHeader,
  HeroCard,
  MetricChip,
  StateCard,
  formatAdminDateTime,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const getStatusColors = (status: AdminGame['status'], r: RenkFn) => {
  if (status === 'ACTIVE') {
    return {
      backgroundColor: r('vurgu', K.primaryDark, 0.2),
      textColor: r('vurgu', K.cyan),
    };
  }

  return {
    backgroundColor: r('girdi', K.white10),
    textColor: r('soluk', K.textMutedDark),
  };
};

const GameListScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();
  const [games, setGames] = useState<AdminGame[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadGames = async (mode: 'initial' | 'refresh') => {
    try {
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);
      const response = await getGames();
      setGames(response);
      setErrorMessage(null);
    } catch (error) {
      setGames([]);
      setErrorMessage(resolveErrorMessage(error, 'Games could not be loaded.'));
    } finally {
      if (mode === 'initial') setLoading(false);
      if (mode === 'refresh') setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadGames('initial');
    }, []),
  );

  const handleDelete = (game: AdminGame) => {
    Alert.alert('Delete Game', `${game.name} will be removed from the game catalog.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteGame(game.id);
            await loadGames('refresh');
          } catch (error) {
            Alert.alert(
              'Delete Failed',
              resolveErrorMessage(error, 'Game could not be deleted.'),
            );
          }
        },
      },
    ]);
  };

  const renderItem = ({ item }: ListRenderItemInfo<AdminGame>) => {
    const statusColors = getStatusColors(item.status, r);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardCopy}>
            <Text style={[styles.cardTitle, { color: r('metin', K.white2) }]}>
              {item.name}
            </Text>
            <Text style={[styles.cardSubtitle, { color: r('metinYumusak', K.textMutedDark) }]}>
              {item.gameCode}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColors.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColors.textColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <Text style={[styles.description, { color: r('metinYumusak', K.textMutedDark) }]}>
          {item.description}
        </Text>

        <View style={styles.metricsRow}>
          <MetricChip label="Slug" value={item.slug || 'Auto'} theme={theme} />
          <MetricChip
            label="Updated"
            value={item.updatedAt ? formatAdminDateTime(item.updatedAt) : 'Not available'}
            theme={theme}
          />
        </View>

        <Text style={[styles.metaText, { color: r('soluk', K.textMutedDark) }]} numberOfLines={1}>
          Icon: {item.icon}
        </Text>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => navigation.navigate('GameForm', { mode: 'edit', gameId: item.id })}
            style={[styles.actionButton, { borderColor: r('cizgi', K.white10) }]}
          >
            <Text style={[styles.actionText, { color: r('metin', K.white2) }]}>Edit</Text>
          </Pressable>
          <Pressable
            onPress={() => handleDelete(item)}
            style={[styles.actionButton, { borderColor: r('zarar', K.errorOpacity, 0.4) }]}
          >
            <Text style={[styles.actionText, { color: r('zarar', K.error) }]}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const activeCount = games.filter(game => game.status === 'ACTIVE').length;

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="Game Management"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Game List', body: 'View all registered games with their current status and metadata.' },
          { title: 'Create', body: 'Tap "Create Game" to add a new game to the catalog. You will need a name, code, icon URL, and description.' },
          { title: 'Edit & Delete', body: 'Use the Edit button to modify a game, or Delete to permanently remove it. Deleting a game with linked items may cause issues.' },
        ]}
      />

      <FlatList
        data={games}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={
          <RefreshControl
            tintColor={r('vurgu', K.cyan)}
            refreshing={refreshing}
            onRefresh={() => loadGames('refresh')}
          />
        }
        ListHeaderComponent={
          <View style={styles.content}>
            <HeroCard
              title="Game catalog"
              description="Create, review and maintain game records that drive item and gameplay mappings."
              theme={theme}
            >
              <View style={styles.heroMetrics}>
                <MetricChip label="Total" value={String(games.length)} theme={theme} />
                <MetricChip label="Active" value={String(activeCount)} theme={theme} />
                <MetricChip
                  label="Inactive"
                  value={String(Math.max(games.length - activeCount, 0))}
                  theme={theme}
                />
              </View>
            </HeroCard>

            <Button
              label="Create Game"
              onPress={() => navigation.navigate('GameForm', { mode: 'create' })}
              style={[styles.primaryButton]}
            />

            {loading ? (
              <StateCard
                theme={theme}
                title="Loading games"
                description="Game records are being fetched from the backend."
                loading
              />
            ) : null}

            {!loading && errorMessage ? (
              <StateCard
                theme={theme}
                title="Game list unavailable"
                description={errorMessage}
              />
            ) : null}

            {!loading && !errorMessage && games.length === 0 ? (
              <StateCard
                theme={theme}
                title="No games yet"
                description="Create the first game record to start building the catalog."
              />
            ) : null}
          </View>
        }
        ListFooterComponent={<View style={styles.footerSpacing} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: { flex: 1 },
  listContent: { paddingBottom: verticalScale(32) },
  content: {
    paddingHorizontal: horizontalScale(20),
    gap: verticalScale(16),
  },
  heroMetrics: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
    marginTop: verticalScale(16),
  },
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
  },
  card: {
    marginHorizontal: horizontalScale(20),
    marginTop: verticalScale(14),
    padding: horizontalScale(18),
    borderRadius: moderateScale(22),
    backgroundColor: r('kart', K.cardBg),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    gap: verticalScale(12),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: horizontalScale(12),
  },
  cardCopy: { flex: 1 },
  cardTitle: {
    fontSize: moderateScale(18),
    fontFamily: 'Inter-Bold',
  },
  cardSubtitle: {
    marginTop: verticalScale(6),
    fontSize: moderateScale(13),
    fontFamily: 'Inter-Medium',
  },
  description: {
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    fontFamily: 'Inter-Regular',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: horizontalScale(10),
  },
  metaText: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Regular',
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  statusText: {
    fontSize: moderateScale(11),
    fontFamily: 'Inter-Bold',
    letterSpacing: 0.3,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
  },
  actionButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: moderateScale(16),
    paddingVertical: verticalScale(14),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: r('girdi', K.surface2),
  },
  actionText: {
    fontSize: moderateScale(14),
    fontFamily: 'Inter-Bold',
  },
  footerSpacing: {
    height: verticalScale(24),
  },
}));

export default GameListScreen;
