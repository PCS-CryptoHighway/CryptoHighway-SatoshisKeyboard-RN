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
  const [expandedTemplates, setExpandedTemplates] = useState<Set<string>>(
    new Set(),
  );
  const [variants, setVariants] = useState<Record<string, any[]>>({});
  const [loadingVariants, setLoadingVariants] = useState<Set<string>>(
    new Set(),
  );

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const { data, error } = await apiClient.get('/notifications/templates', {
        params: { limit: 100 },
      });
      if (error) {
        console.error(error);
        Alert.alert('Error', 'Failed to fetch templates');
        return;
      }
      // Templates API returns { data, cursor, limit } structure
      const templatesData = (data as any)?.data || data || [];
      setTemplates(Array.isArray(templatesData) ? templatesData : []);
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

  const fetchVariants = async (templateId: string) => {
    if (variants[templateId] || loadingVariants.has(templateId)) {
      return;
    }

    try {
      setLoadingVariants(prev => new Set(prev).add(templateId));
      const { data, error } = await apiClient.get(
        `/notifications/templates/${templateId}/variants`,
        {
          params: { limit: 100 },
        },
      );
      if (error) {
        console.error(error);
        return;
      }
      const variantsData = (data as any)?.data || data || [];
      setVariants(prev => ({
        ...prev,
        [templateId]: Array.isArray(variantsData) ? variantsData : [],
      }));
    } catch (error) {
      console.error(error);
    } finally {
      setLoadingVariants(prev => {
        const next = new Set(prev);
        next.delete(templateId);
        return next;
      });
    }
  };

  const toggleTemplate = (templateId: string) => {
    const isExpanded = expandedTemplates.has(templateId);
    if (isExpanded) {
      setExpandedTemplates(prev => {
        const next = new Set(prev);
        next.delete(templateId);
        return next;
      });
    } else {
      setExpandedTemplates(prev => new Set(prev).add(templateId));
      fetchVariants(templateId);
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const isExpanded = expandedTemplates.has(item.id);
    const templateVariants = variants[item.id] || [];
    const isLoadingVariants = loadingVariants.has(item.id);

    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.text.muted,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => toggleTemplate(item.id)}
          style={{ flex: 1 }}
        >
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.cardTitle, { color: theme.colors.onBackground }]}
              >
                {item.key}
              </Text>
              <Text
                style={[
                  styles.cardSubtitle,
                  { color: theme.colors.text.muted },
                ]}
              >
                {item.category} - {item.target}
              </Text>
              <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>
                Active: {item.isActive ? 'Yes' : 'No'}
              </Text>
            </View>
            <Text style={{ color: theme.colors.primary, fontSize: 20 }}>
              {isExpanded ? '▼' : '▶'}
            </Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View
            style={{
              marginTop: 10,
              paddingTop: 10,
              borderTopWidth: 1,
              borderTopColor: theme.colors.text.muted,
            }}
          >
            {isLoadingVariants ? (
              <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>
                Loading variants...
              </Text>
            ) : templateVariants.length > 0 ? (
              <>
                <Text
                  style={[
                    styles.variantTitle,
                    { color: theme.colors.onBackground },
                  ]}
                >
                  Variants ({templateVariants.length}):
                </Text>
                {templateVariants.map((variant: any, idx: number) => (
                  <View
                    key={variant.id || idx}
                    style={[
                      styles.variantCard,
                      { backgroundColor: theme.colors.background },
                    ]}
                  >
                    <Text
                      style={{ color: theme.colors.text.muted, fontSize: 12 }}
                    >
                      Locale: {variant.locale}
                    </Text>
                    <Text
                      style={{
                        color: theme.colors.onBackground,
                        fontSize: 12,
                        marginTop: 4,
                      }}
                    >
                      {variant.title}
                    </Text>
                    <Text
                      style={{
                        color: theme.colors.text.muted,
                        fontSize: 11,
                        marginTop: 2,
                      }}
                    >
                      {variant.body}
                    </Text>
                  </View>
                ))}
              </>
            ) : (
              <Text style={{ color: theme.colors.text.muted, fontSize: 12 }}>
                No variants found
              </Text>
            )}
          </View>
        )}
      </View>
    );
  };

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
  variantTitle: {
    fontSize: 14,
    fontFamily: 'Inter-Bold',
    marginBottom: 8,
  },
  variantCard: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 8,
  },
});

export default NotificationTemplateListScreen;
