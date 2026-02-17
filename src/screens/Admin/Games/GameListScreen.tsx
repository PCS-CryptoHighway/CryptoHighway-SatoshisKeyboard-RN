import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { apiClient } from '../../../services/apiClient';
import BackHeader from '../../../components/BackHeader';
import Button from '../../../components/Button';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../utils/metrics';

const GameListScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const { data, error } = await apiClient.get('/games', {
        params: { limit: 100 },
      });
      if (error) {
        console.error(error);
        Alert.alert('Error', 'Failed to fetch games');
        return;
      }
      // Games API returns { data, cursor, limit } structure
      const gamesData = (data as any)?.data || data || [];
      setGames(Array.isArray(gamesData) ? gamesData : []);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch games');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchGames();
    }
  }, [isFocused]);

  const handleDelete = (id: string) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this game?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiClient.delete(`/games/${id}`);
              fetchGames();
            } catch (error) {
              Alert.alert('Error', 'Failed to delete game');
            }
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: any }) => (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.text.muted,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.cardTitle, { color: theme.colors.onBackground }]}>
          {item.name}
        </Text>
        <Text style={[styles.cardSubtitle, { color: theme.colors.text.muted }]}>
          {item.provider} - {item.category}
        </Text>
        <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>
          ID: {item.id}
        </Text>
      </View>
      <TouchableOpacity
        onPress={() => handleDelete(item.id)}
        style={styles.deleteBtn}
      >
        <Text style={{ color: theme.colors.error }}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <BackHeader onPress={() => navigation.goBack()} style={{ width: 50 }} />
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          Games
        </Text>
      </View>

      <View style={styles.content}>
        <Button
          label="Add New Game"
          onPress={() => navigation.navigate('GameForm')}
          style={[{ marginBottom: 15 }]}
        />

        <FlatList
          data={games}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          refreshing={loading}
          onRefresh={fetchGames}
          ListEmptyComponent={
            <Text
              style={{ color: theme.colors.text.muted, textAlign: 'center' }}
            >
              No games found
            </Text>
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: verticalScale(60),
    paddingBottom: verticalScale(10),
    paddingHorizontal: horizontalScale(10),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'DMSans-Bold',
    marginLeft: horizontalScale(10),
  },
  content: {
    flex: 1,
    padding: horizontalScale(20),
  },
  card: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: 'DMSans-Bold',
  },
  cardSubtitle: {
    fontSize: 14,
    fontFamily: 'DMSans-Regular',
  },
  deleteBtn: {
    padding: 8,
  },
});

export default GameListScreen;
