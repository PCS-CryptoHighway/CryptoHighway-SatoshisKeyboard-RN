import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  createItem,
  getCategories,
  getGames,
  getItem,
  updateItem,
} from '../../../services/admin/catalogManagement/catalogManagement.service';
import {
  AdminCategory,
  AdminGame,
  AdminItemStatus,
} from '../../../services/admin/catalogManagement/catalogManagement.types';
import { ItemManagementStackParamList } from '../../../navigations/types';
import {
  AdminHeader,
  HeroCard,
  InputField,
  SectionCard,
  SelectField,
  SelectionModal,
  StateCard,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

type Props = NativeStackScreenProps<ItemManagementStackParamList, 'ItemForm'>;

type ItemFormState = {
  name: string;
  description: string;
  status: AdminItemStatus;
  imageUrl: string;
  itemCode: string;
  gameId?: string;
  categoryId?: string;
  metadataText: string;
  consumable: boolean;
};

const STATUS_OPTIONS = [
  { id: 'ACTIVE', title: 'Active', subtitle: 'Visible in active inventory flows.' },
  { id: 'INACTIVE', title: 'Inactive', subtitle: 'Stored but disabled for active use.' },
];

const BOOLEAN_OPTIONS = [
  { id: 'true', title: 'Yes', subtitle: 'This item is consumed on use.' },
  { id: 'false', title: 'No', subtitle: 'This item remains after use.' },
];

const INITIAL_FORM: ItemFormState = {
  name: '',
  description: '',
  status: 'ACTIVE',
  imageUrl: '',
  itemCode: '',
  gameId: undefined,
  categoryId: undefined,
  metadataText: '',
  consumable: false,
};

const ItemFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const isEdit = route.params.mode === 'edit';
  const editingItemId = isEdit ? route.params.itemId : undefined;
  const initialEditItem = isEdit ? route.params.initialItem : undefined;
  const [form, setForm] = useState<ItemFormState>(INITIAL_FORM);
  const [games, setGames] = useState<AdminGame[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [consumableModalVisible, setConsumableModalVisible] = useState(false);
  const [gameModalVisible, setGameModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);

  useEffect(() => {
    let active = true;

    const loadDependencies = async () => {
      try {
        setLoading(true);
        const [gamesResponse, categoriesResponse] = await Promise.all([
          getGames(),
          getCategories(),
        ]);

        if (!active) {
          return;
        }

        setGames(gamesResponse);
        setCategories(categoriesResponse);

        if (isEdit) {
          const existing = initialEditItem ?? (await getItem(editingItemId || ''));

          if (!active) {
            return;
          }

          setForm({
            name: existing.name,
            description: existing.description,
            status: existing.status as AdminItemStatus,
            imageUrl: existing.imageUrl,
            itemCode: existing.itemCode,
            gameId: existing.gameId || undefined,
            categoryId: existing.categoryId || undefined,
            metadataText: existing.metadata ? JSON.stringify(existing.metadata, null, 2) : '',
            consumable: Boolean(existing.consumable),
          });
        } else {
          setForm(INITIAL_FORM);
        }

        setErrorMessage(null);
      } catch (error) {
        if (active) {
          setErrorMessage(resolveErrorMessage(error, 'Item data could not be loaded.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDependencies();

    return () => {
      active = false;
    };
  }, [editingItemId, initialEditItem, isEdit, route.params]);

  const updateField = <K extends keyof ItemFormState>(field: K, value: ItemFormState[K]) => {
    setForm(previous => ({ ...previous, [field]: value }));
  };

  const gameOptions = useMemo(
    () => [
      { id: '', title: 'No game', subtitle: 'Keep this item independent from a game.' },
      ...games.map(game => ({
        id: game.id,
        title: game.name,
        subtitle: game.gameCode,
        meta: game.status,
      })),
    ],
    [games],
  );

  const categoryOptions = useMemo(
    () => [
      { id: '', title: 'No category', subtitle: 'Leave the category assignment empty.' },
      ...categories.map(category => ({
        id: category.id,
        title: category.name,
        subtitle: category.gameId
          ? games.find(game => game.id === category.gameId)?.name || 'Linked to game'
          : 'Global category',
      })),
    ],
    [categories, games],
  );

  const selectedGameLabel =
    games.find(game => game.id === form.gameId)?.name || (form.gameId ? 'Selected game' : 'No game');
  const selectedCategoryLabel =
    categories.find(category => category.id === form.categoryId)?.name ||
    (form.categoryId ? 'Selected category' : 'No category');

  const validateForm = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!form.description.trim()) return 'Description is required.';
    if (!form.imageUrl.trim()) return 'Image URL is required.';
    if (!/^https?:\/\//i.test(form.imageUrl.trim())) return 'Image URL must be a valid URL.';
    if (!isEdit && !form.itemCode.trim()) return 'Item code is required.';
    if (form.metadataText.trim()) {
      try {
        JSON.parse(form.metadataText);
      } catch {
        return 'Metadata must be valid JSON.';
      }
    }
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateForm();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    try {
      setSubmitting(true);
      const metadata = form.metadataText.trim()
        ? (JSON.parse(form.metadataText) as Record<string, unknown>)
        : undefined;

      if (isEdit) {
        if (!editingItemId) {
          throw new Error('Item ID is missing.');
        }

        await updateItem(editingItemId, {
          name: form.name.trim(),
          description: form.description.trim(),
          status: form.status,
          imageUrl: form.imageUrl.trim(),
          ...(form.gameId ? { gameId: form.gameId } : {}),
          ...(form.categoryId ? { categoryId: form.categoryId } : {}),
          ...(metadata ? { metadata } : {}),
          consumable: form.consumable,
        });
      } else {
        await createItem({
          name: form.name.trim(),
          description: form.description.trim(),
          status: form.status,
          imageUrl: form.imageUrl.trim(),
          itemCode: form.itemCode.trim(),
          ...(form.gameId ? { gameId: form.gameId } : {}),
          ...(form.categoryId ? { categoryId: form.categoryId } : {}),
          ...(metadata ? { metadata } : {}),
          consumable: form.consumable,
        });
      }

      Alert.alert('Saved', isEdit ? 'Item updated successfully.' : 'Item created successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Save Failed', resolveErrorMessage(error, 'Item could not be saved.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title={isEdit ? 'Edit Item' : 'Create Item'}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Item Form', body: 'Create or edit an inventory item definition.' },
          { title: 'Item Code', body: 'Unique identifier for this item. Used by backend systems for rewards, trades, and caravan links.' },
          { title: 'Game & Category', body: 'Link the item to a game and optionally assign a category for organized browsing.' },
          { title: 'Metadata', body: 'Optional JSON metadata for custom properties like rarity, stats, or visual attributes.' },
        ]}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <HeroCard
            title={isEdit ? 'Update item record' : 'Create item record'}
            description="Maintain item definitions with valid game and category links instead of manual UUID entry."
            theme={theme}
          >
            {isEdit ? (
              <View style={styles.referenceRow}>
                <Text style={[styles.referenceLabel, { color: r('soluk', K.textMutedDark) }]}>Item Code</Text>
                <Text style={[styles.referenceValue, { color: r('metin', K.white2) }]}>{form.itemCode}</Text>
              </View>
            ) : null}
          </HeroCard>

          {loading ? (
            <StateCard
              theme={theme}
              title="Loading item"
              description="Existing item values and lookup data are being loaded."
              loading
            />
          ) : null}

          {!loading && errorMessage ? (
            <StateCard
              theme={theme}
              title="Item unavailable"
              description={errorMessage}
            />
          ) : null}

          {!loading && !errorMessage ? (
            <>
              <SectionCard
                title="Item Info"
                subtitle="Core fields used by the backend item schema."
                theme={theme}
              >
                <InputField
                  label="Name"
                  value={form.name}
                  onChangeText={value => updateField('name', value)}
                  placeholder="Enter item name"
                  theme={theme}
                />
                <InputField
                  label="Description"
                  value={form.description}
                  onChangeText={value => updateField('description', value)}
                  placeholder="Describe the item"
                  multiline
                  theme={theme}
                />
                <InputField
                  label="Image URL"
                  value={form.imageUrl}
                  onChangeText={value => updateField('imageUrl', value)}
                  placeholder="https://..."
                  theme={theme}
                />
                <InputField
                  label="Item Code"
                  value={form.itemCode}
                  onChangeText={isEdit ? undefined : value => updateField('itemCode', value)}
                  placeholder="Unique item code"
                  theme={theme}
                  editable={!isEdit}
                />
                <SelectField
                  label="Status"
                  value={STATUS_OPTIONS.find(option => option.id === form.status)?.title}
                  placeholder="Select status"
                  theme={theme}
                  onPress={() => setStatusModalVisible(true)}
                />
                <SelectField
                  label="Consumable"
                  value={form.consumable ? 'Yes' : 'No'}
                  placeholder="Select consumable flag"
                  theme={theme}
                  onPress={() => setConsumableModalVisible(true)}
                />
              </SectionCard>

              <SectionCard
                title="Assignments"
                subtitle="Use readable selections for game and category relations."
                theme={theme}
              >
                <SelectField
                  label="Game"
                  value={selectedGameLabel}
                  placeholder="Select game"
                  theme={theme}
                  onPress={() => setGameModalVisible(true)}
                />
                <SelectField
                  label="Category"
                  value={selectedCategoryLabel}
                  placeholder="Select category"
                  theme={theme}
                  onPress={() => setCategoryModalVisible(true)}
                />
              </SectionCard>

              <SectionCard
                title="Metadata"
                subtitle="Optional JSON payload stored with the item."
                theme={theme}
              >
                <InputField
                  label="Metadata JSON"
                  value={form.metadataText}
                  onChangeText={value => updateField('metadataText', value)}
                  placeholder='{"rarityWeight": 10}'
                  multiline
                  theme={theme}
                />
              </SectionCard>

              <Button
                label={isEdit ? 'Save Changes' : 'Create Item'}
                onPress={handleSubmit}
                loading={submitting}
                style={[styles.primaryButton]}
              />
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={statusModalVisible}
        title="Select Item Status"
        options={STATUS_OPTIONS}
        selectedId={form.status}
        onSelect={value => updateField('status', value as AdminItemStatus)}
        onClose={() => setStatusModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={consumableModalVisible}
        title="Select Consumable State"
        options={BOOLEAN_OPTIONS}
        selectedId={String(form.consumable)}
        onSelect={value => updateField('consumable', value === 'true')}
        onClose={() => setConsumableModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={gameModalVisible}
        title="Select Game"
        options={gameOptions}
        selectedId={form.gameId || ''}
        onSelect={value => updateField('gameId', value || undefined)}
        onClose={() => setGameModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={categoryModalVisible}
        title="Select Category"
        options={categoryOptions}
        selectedId={form.categoryId || ''}
        onSelect={value => updateField('categoryId', value || undefined)}
        onClose={() => setCategoryModalVisible(false)}
        theme={theme}
      />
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
  referenceRow: {
    marginTop: verticalScale(16),
    padding: horizontalScale(14),
    borderRadius: moderateScale(16),
    backgroundColor: r('girdi', K.surface2),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
    gap: verticalScale(6),
  },
  referenceLabel: {
    fontSize: moderateScale(12),
    fontFamily: 'Inter-Medium',
  },
  referenceValue: {
    fontSize: moderateScale(16),
    fontFamily: 'Inter-Bold',
  },
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
  },
}));

export default ItemFormScreen;
