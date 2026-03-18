import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { apiClient } from '../../../services/apiClient';
import BackHeader from '../../../components/BackHeader';
import { AdminHeader } from '../Caravan/CaravanAdminShared';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import {
  moderateScale,
  verticalScale,
  horizontalScale,
} from '../../../utils/metrics';
import { TextInput } from 'react-native-gesture-handler';
import { AdminUser } from './types';

const UserListScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [cursor, setCursor] = useState<string | undefined>();
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const fetchUsers = useCallback(
    async (reset = false) => {
      try {
        if (reset) {
          setLoading(true);
          setUsers([]);
          setCursor(undefined);
          setHasMore(true);
        } else {
          setLoadingMore(true);
        }

        const {
          data,
          error,
          cursor: nextCursor,
        } = await apiClient.get<AdminUser[]>('/users', {
          params: {
            search: search || undefined,
            cursor: reset ? undefined : cursor,
            limit: 20,
          },
        });
        if (error) {
          console.error(error);
          Alert.alert('Error', 'Failed to fetch users');
          return;
        }

        if (reset) {
          setUsers(data || []);
        } else {
          setUsers(prev => [...prev, ...(data || [])]);
        }

        setCursor(nextCursor);
        setHasMore(!!nextCursor);
      } catch (error) {
        console.error(error);
        Alert.alert('Error', 'Failed to fetch users');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [cursor, search],
  );

  useEffect(() => {
    if (isFocused) {
      fetchUsers(true);
    }
  }, [isFocused, fetchUsers]);

  const handleSearch = () => {
    fetchUsers(true);
  };

  const handleLoadMore = () => {
    if (!loadingMore && hasMore && cursor) {
      fetchUsers(false);
    }
  };

  const renderItem = ({ item }: { item: AdminUser }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('UserDetail', { userId: item.id })}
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
          {item.username}
        </Text>
        <Text style={[styles.cardSubtitle, { color: theme.colors.text.muted }]}>
          {item.email}
        </Text>
        <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>
          ID: {item.id}
        </Text>
        <View style={{ flexDirection: 'row', marginTop: 5 }}>
          {item.roles?.map((role, index) => (
            <Text
              key={index}
              style={{
                color: theme.colors.primary,
                fontSize: 10,
                marginRight: 5,
                backgroundColor: theme.colors.background,
                padding: 2,
                borderRadius: 4,
              }}
            >
              {role}
            </Text>
          ))}
        </View>
      </View>
      <Text style={{ color: theme.colors.text.muted }}>View</Text>
    </TouchableOpacity>
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <AdminHeader
        title="Users"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'User Management', body: 'Browse and search platform users. Use the search bar to find users by name or email.' },
          { title: 'User Details', body: 'Tap a user to view their full profile, wallet balance, subscription status, and activity.' },
        ]}
      />

      <View style={styles.content}>
        <View style={styles.searchContainer}>
          <TextInput
            style={[
              styles.searchInput,
              {
                color: theme.colors.onBackground,
                borderColor: theme.colors.primary,
                backgroundColor: theme.colors.surface,
              },
            ]}
            placeholder="Search by username or email..."
            placeholderTextColor={theme.colors.text.muted}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity
            onPress={handleSearch}
            style={[
              styles.searchButton,
              { backgroundColor: theme.colors.primary },
            ]}
          >
            <Text style={{ color: '#fff' }}>Search</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={users}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          refreshing={loading}
          onRefresh={() => fetchUsers(true)}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={
            <Text
              style={{
                color: theme.colors.text.muted,
                textAlign: 'center',
                marginTop: 20,
              }}
            >
              No users found
            </Text>
          }
          ListFooterComponent={
            loadingMore ? (
              <Text
                style={{
                  color: theme.colors.text.muted,
                  textAlign: 'center',
                  padding: 20,
                }}
              >
                Loading more...
              </Text>
            ) : null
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
    paddingTop: verticalScale(Platform.OS === 'android' ? 40 : 60),
    paddingBottom: verticalScale(10),
    paddingHorizontal: horizontalScale(10),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'Inter-Bold',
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
    fontFamily: 'Inter-Bold',
  },
  cardSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  searchContainer: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginRight: 10,
    fontFamily: 'Inter-Regular',
  },
  searchButton: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
    borderRadius: 8,
  },
});

export default UserListScreen;
