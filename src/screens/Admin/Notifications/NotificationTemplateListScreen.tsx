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

const NotificationTemplateListScreen = () => {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const isFocused = useIsFocused();
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/notifications/templates'); // Assuming valid endpoint
      setTemplates((res.data as any).data || []);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      fetchTemplates();
    }
  }, [isFocused]);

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
          {item.key}
        </Text>
        <Text style={[styles.cardSubtitle, { color: theme.colors.text.muted }]}>
          {item.category} - {item.target}
        </Text>
        <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>
          Active: {item.isActive ? 'Yes' : 'No'}
        </Text>
      </View>
    </View>
  );

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <BackHeader onPress={() => navigation.goBack()} style={{ width: 50 }} />
        <Text style={[styles.title, { color: theme.colors.onBackground }]}>
          Notification Templates
        </Text>
      </View>

      <View style={styles.content}>
        <Button
          label="Add New Template"
          onPress={() => navigation.navigate('NotificationTemplateForm')}
          style={[{ marginBottom: 15 }]}
        />

        <FlatList
          data={templates}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          refreshing={loading}
          onRefresh={fetchTemplates}
          ListEmptyComponent={
            <Text
              style={{ color: theme.colors.text.muted, textAlign: 'center' }}
            >
              No templates found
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
});

export default NotificationTemplateListScreen;
