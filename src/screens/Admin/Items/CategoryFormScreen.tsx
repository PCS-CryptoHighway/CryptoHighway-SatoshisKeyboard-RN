import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  createCategory,
  getCategory,
  updateCategory,
} from '../../../services/admin/catalogManagement/catalogManagement.service';
import { ItemManagementStackParamList } from '../../../navigations/types';
import {
  AdminHeader,
  HeroCard,
  InputField,
  SectionCard,
  StateCard,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

type Props = NativeStackScreenProps<ItemManagementStackParamList, 'CategoryForm'>;

const CategoryFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const isEdit = route.params.mode === 'edit';
  const editingCategoryId = isEdit ? route.params.categoryId : undefined;
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isEdit) {
      setName('');
      setLoading(false);
      return;
    }

    let active = true;

    const loadCategory = async () => {
      try {
        setLoading(true);
        if (!editingCategoryId) {
          throw new Error('Category ID is missing.');
        }
        const category = await getCategory(editingCategoryId);
        if (!active) {
          return;
        }
        setName(category.name);
        setErrorMessage(null);
      } catch (error) {
        if (active) {
          setErrorMessage(resolveErrorMessage(error, 'Category details could not be loaded.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadCategory();

    return () => {
      active = false;
    };
  }, [editingCategoryId, isEdit]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Category name is required.');
      return;
    }

    try {
      setSubmitting(true);
      if (isEdit) {
        if (!editingCategoryId) {
          throw new Error('Category ID is missing.');
        }
        await updateCategory(editingCategoryId, { name: name.trim() });
      } else {
        await createCategory({ name: name.trim() });
      }

      Alert.alert('Saved', isEdit ? 'Category updated successfully.' : 'Category created successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Save Failed', resolveErrorMessage(error, 'Category could not be saved.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title={isEdit ? 'Edit Category' : 'Create Category'}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Category Form', body: 'Create or edit an item category.' },
          { title: 'Name', body: 'Choose a clear, descriptive name. This is displayed to users in category filters.' },
        ]}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <HeroCard
            title={isEdit ? 'Update category record' : 'Create category record'}
            description="Keep category names clean and consistent for item assignment flows."
            theme={theme}
          />
          {loading ? (
            <StateCard
              theme={theme}
              title="Loading category"
              description="Existing category values are being loaded."
              loading
            />
          ) : null}
          {!loading && errorMessage ? (
            <StateCard
              theme={theme}
              title="Category unavailable"
              description={errorMessage}
            />
          ) : null}
          {!loading && !errorMessage ? (
            <>
              <SectionCard
                title="Category Info"
                subtitle="Only the category name is required by the backend schema."
                theme={theme}
              >
                <InputField
                  label="Name"
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter category name"
                  theme={theme}
                />
              </SectionCard>
              <Button
                label={isEdit ? 'Save Changes' : 'Create Category'}
                onPress={handleSubmit}
                loading={submitting}
                style={[styles.primaryButton]}
              />
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: {
    paddingHorizontal: horizontalScale(20),
    paddingBottom: verticalScale(32),
    gap: verticalScale(16),
  },
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
  },
}));

export default CategoryFormScreen;
