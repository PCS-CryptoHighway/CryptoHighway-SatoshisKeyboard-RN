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
import { ekranStili, useRenk, type RenkFn } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { CaravanManagementStackParamList } from '../../../navigations/types';
import {
  createCaravanItem,
  getAdminItems,
  getCaravanItem,
  getStoreProducts,
  updateCaravanItem,
} from '../../../services/admin/caravanManagement/caravanManagement.service';
import {
  AdminCatalogItem,
  AdminStoreProduct,
  CaravanItemStatus,
} from '../../../services/admin/caravanManagement/caravanManagement.types';
import {
  AdminHeader,
  DateTimePickerModal,
  HeroCard,
  InputField,
  SectionCard,
  SelectField,
  SelectionModal,
  StateCard,
  formatAdminDateTime,
  resolveErrorMessage,
} from './CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

type Props = NativeStackScreenProps<
  CaravanManagementStackParamList,
  'CaravanItemForm'
>;

type FormState = {
  storeProductId: string;
  itemId: string;
  startsAt: string;
  endsAt: string;
  status: string;
};

const DEFAULT_FORM: FormState = {
  storeProductId: '',
  itemId: '',
  startsAt: '',
  endsAt: '',
  status: '',
};

const getStatusColors = (
  status: CaravanItemStatus | undefined,
  r: RenkFn,
) => {
  switch (status) {
    case 'ACTIVE':
      return {
        backgroundColor: r('vurgu', K.primaryDark, 0.2),
        textColor: r('vurgu', K.cyan),
      };
    case 'SCHEDULED':
      return {
        backgroundColor: r('girdi', K.white10),
        textColor: r('amber', K.secondary),
      };
    case 'ENDED':
      return {
        backgroundColor: r('girdi', K.white10),
        textColor: r('soluk', K.textMutedDark),
      };
    case 'CANCELED':
      return {
        backgroundColor: r('zarar', K.errorOpacity, 0.4),
        textColor: r('zarar', K.error),
      };
    default:
      return {
        backgroundColor: r('girdi', K.white10),
        textColor: r('soluk', K.textMutedDark),
      };
  }
};

const CaravanItemFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const isEditMode = route.params.mode === 'edit';
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [storeProducts, setStoreProducts] = useState<AdminStoreProduct[]>([]);
  const [catalogItems, setCatalogItems] = useState<AdminCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [detailMeta, setDetailMeta] = useState<{
    googleProductId?: string;
    appleProductId?: string;
    itemName?: string;
    startsAt?: string;
    endsAt?: string;
  } | null>(null);
  const [storePickerVisible, setStorePickerVisible] = useState(false);
  const [itemPickerVisible, setItemPickerVisible] = useState(false);
  const [startsAtPickerVisible, setStartsAtPickerVisible] = useState(false);
  const [endsAtPickerVisible, setEndsAtPickerVisible] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const [products, items, detail] = await Promise.all([
          getStoreProducts(),
          getAdminItems(),
          isEditMode
            ? getCaravanItem(route.params.caravanItemId)
            : Promise.resolve(null),
        ]);
        if (!active) {
          return;
        }
        setStoreProducts(products);
        setCatalogItems(items);
        if (detail) {
          setForm({
            storeProductId: '',
            itemId: detail.itemId,
            startsAt: detail.startsAt,
            endsAt: detail.endsAt,
            status: detail.status ?? '',
          });
          setDetailMeta({
            googleProductId: detail.googleProductId,
            appleProductId: detail.appleProductId,
            itemName: detail.name,
            startsAt: detail.startsAt,
            endsAt: detail.endsAt,
          });
        }
      } catch (error) {
        if (!active) {
          return;
        }
        setErrorMessage(
          resolveErrorMessage(error, 'Caravan item form could not be prepared.'),
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [isEditMode, route.params]);

  const title = useMemo(
    () => (isEditMode ? 'Edit Caravan Item' : 'Create Caravan Item'),
    [isEditMode],
  );

  const selectedStoreProduct = storeProducts.find(
    item => item.id === form.storeProductId,
  );
  const selectedCatalogItem = catalogItems.find(item => item.id === form.itemId);

  const selectedStoreProductLabel = selectedStoreProduct
    ? `${selectedStoreProduct.managementName || selectedStoreProduct.internalId || 'Store Product'}\nGoogle: ${selectedStoreProduct.googleProductId}\nApple: ${selectedStoreProduct.appleProductId}`
    : '';

  const selectedItemLabel = selectedCatalogItem
    ? `${selectedCatalogItem.name}${selectedCatalogItem.itemCode ? `\nCode: ${selectedCatalogItem.itemCode}` : ''}`
    : detailMeta?.itemName || '';

  const statusColors = getStatusColors(
    form.status as CaravanItemStatus | undefined,
    r,
  );

  const validate = () => {
    if (!isEditMode && !form.storeProductId.trim()) {
      return 'Store product selection is required.';
    }
    if (!form.itemId.trim()) {
      return 'Item selection is required.';
    }
    if (!form.startsAt.trim()) {
      return 'startsAt is required.';
    }
    if (!form.endsAt.trim()) {
      return 'endsAt is required.';
    }
    if (Number.isNaN(new Date(form.startsAt).getTime())) {
      return 'startsAt must be a valid datetime string.';
    }
    if (Number.isNaN(new Date(form.endsAt).getTime())) {
      return 'endsAt must be a valid datetime string.';
    }
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validate();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    try {
      setSubmitting(true);
      if (isEditMode) {
        const updated = await updateCaravanItem(route.params.caravanItemId, {
          startsAt: form.startsAt.trim(),
          endsAt: form.endsAt.trim(),
          ...(form.status.trim()
            ? { status: form.status.trim().toUpperCase() as any }
            : {}),
        });
        setForm(previous => ({
          ...previous,
          status: updated.status ?? previous.status,
          startsAt: updated.startsAt,
          endsAt: updated.endsAt,
        }));
      } else {
        await createCaravanItem({
          storeProductId: form.storeProductId.trim(),
          itemId: form.itemId.trim(),
          startsAt: form.startsAt.trim(),
          endsAt: form.endsAt.trim(),
        });
      }
      Alert.alert(
        'Success',
        isEditMode
          ? 'Caravan item updated successfully.'
          : 'Caravan item created successfully.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      Alert.alert(
        'Error',
        resolveErrorMessage(error, 'Caravan item could not be saved.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title={title}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Caravan Item Form', body: 'Create or edit a limited-time caravan item.' },
          { title: 'Item Link', body: 'Select the catalog item this caravan entry represents. The item must exist in the item catalog first.' },
          { title: 'Schedule', body: 'Set start and end dates carefully. Users can only see and purchase the item within this window.' },
          { title: 'Pricing', body: 'Price is set in the in-game currency. Stock limit controls maximum purchases.' },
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
          {loading ? (
            <StateCard
              theme={theme}
              title="Loading caravan item"
              description="Fetching store products, items and current caravan record."
              loading
            />
          ) : errorMessage ? (
            <StateCard
              theme={theme}
              title="Caravan item unavailable"
              description={errorMessage}
            />
          ) : (
            <>
              <HeroCard
                title={title}
                description="Caravan items link a store product and a catalog item to a scheduled sale window."
                theme={theme}
              >
                <View style={styles.heroMetaRow}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: statusColors.backgroundColor },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: statusColors.textColor },
                      ]}
                    >
                      {form.status || 'UNKNOWN'}
                    </Text>
                  </View>
                  {detailMeta?.startsAt ? (
                    <Text style={[styles.helperText, { color: r('metinYumusak', K.textMutedDark) }]}>
                      Window: {formatAdminDateTime(detailMeta.startsAt)} - {formatAdminDateTime(detailMeta.endsAt)}
                    </Text>
                  ) : null}
                </View>
                {isEditMode ? (
                  <Text style={[styles.helperText, { color: r('metinYumusak', K.textMutedDark) }]}>
                    Edit mode updates the active schedule. Linked product details are shown for reference.
                  </Text>
                ) : null}
              </HeroCard>
              <SectionCard
                title="Sale Window"
                subtitle="Pick the UTC start and end time for this caravan item."
                theme={theme}
              >
                <SelectField
                  label="startsAt"
                  value={
                    form.startsAt
                      ? `${form.startsAt}\n${formatAdminDateTime(form.startsAt)}`
                      : undefined
                  }
                  placeholder="Select start date"
                  theme={theme}
                  onPress={() => setStartsAtPickerVisible(true)}
                />
                <SelectField
                  label="endsAt"
                  value={
                    form.endsAt
                      ? `${form.endsAt}\n${formatAdminDateTime(form.endsAt)}`
                      : undefined
                  }
                  placeholder="Select end date"
                  theme={theme}
                  onPress={() => setEndsAtPickerVisible(true)}
                />
                <InputField
                  label="Status"
                  value={form.status}
                  onChangeText={value =>
                    setForm(previous => ({
                      ...previous,
                      status: value.toUpperCase(),
                    }))
                  }
                  placeholder="ACTIVE | SCHEDULED | CANCELED | ENDED"
                  theme={theme}
                  editable={isEditMode}
                />
              </SectionCard>
              <SectionCard
                title="Links"
                subtitle={
                  isEditMode
                    ? 'Linked references are shown for context. Create mode uses selectable records.'
                    : 'Choose the item and store product from admin-friendly selectors.'
                }
                theme={theme}
              >
                <SelectField
                  label="Store Product"
                  value={
                    selectedStoreProductLabel ||
                    (detailMeta
                      ? `Google: ${detailMeta.googleProductId || 'Not available'}\nApple: ${detailMeta.appleProductId || 'Not available'}`
                      : undefined)
                  }
                  placeholder="Select a store product"
                  theme={theme}
                  disabled={isEditMode}
                  onPress={() => setStorePickerVisible(true)}
                />
                <SelectField
                  label="Item"
                  value={selectedItemLabel || undefined}
                  placeholder="Select an item"
                  theme={theme}
                  disabled={isEditMode}
                  onPress={() => setItemPickerVisible(true)}
                />
                {detailMeta ? (
                  <View style={styles.detailPanel}>
                    <Text
                      style={[styles.detailTitle, { color: r('metin', K.white2) }]}
                    >
                      Current linked data
                    </Text>
                    <Text style={[styles.helperText, { color: r('metinYumusak', K.textMutedDark) }]}>
                      Item: {detailMeta.itemName || form.itemId}
                    </Text>
                    <Text style={[styles.helperText, { color: r('metinYumusak', K.textMutedDark) }]}>
                      Google: {detailMeta.googleProductId || 'Not available'}
                    </Text>
                    <Text style={[styles.helperText, { color: r('metinYumusak', K.textMutedDark) }]}>
                      Apple: {detailMeta.appleProductId || 'Not available'}
                    </Text>
                  </View>
                ) : null}
              </SectionCard>
              <Button
                label={isEditMode ? 'Update Caravan Item' : 'Create Caravan Item'}
                onPress={handleSubmit}
                loading={submitting}
                style={[styles.primaryButton]}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={storePickerVisible}
        title="Select Store Product"
        selectedId={form.storeProductId}
        theme={theme}
        onClose={() => setStorePickerVisible(false)}
        onSelect={id =>
          setForm(previous => ({
            ...previous,
            storeProductId: id,
          }))
        }
        options={storeProducts.map(product => ({
          id: product.id,
          title: product.managementName || product.internalId || product.id,
          subtitle: `Google: ${product.googleProductId}`,
          meta: `Apple: ${product.appleProductId}`,
        }))}
      />

      <SelectionModal
        visible={itemPickerVisible}
        title="Select Item"
        selectedId={form.itemId}
        theme={theme}
        onClose={() => setItemPickerVisible(false)}
        onSelect={id =>
          setForm(previous => ({
            ...previous,
            itemId: id,
          }))
        }
        options={catalogItems.map(item => ({
          id: item.id,
          title: item.name,
          subtitle: item.itemCode ? `Code: ${item.itemCode}` : undefined,
          meta: item.id,
        }))}
      />

      <DateTimePickerModal
        visible={startsAtPickerVisible}
        title="Select Start Date"
        initialValue={form.startsAt}
        onClose={() => setStartsAtPickerVisible(false)}
        onConfirm={value =>
          setForm(previous => ({
            ...previous,
            startsAt: value,
          }))
        }
        theme={theme}
      />

      <DateTimePickerModal
        visible={endsAtPickerVisible}
        title="Select End Date"
        initialValue={form.endsAt}
        onClose={() => setEndsAtPickerVisible(false)}
        onConfirm={value =>
          setForm(previous => ({
            ...previous,
            endsAt: value,
          }))
        }
        theme={theme}
      />
    </View>
  );
};

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  detailPanel: {
    backgroundColor: r('girdi', K.surface2),
    borderColor: r('cizgi', K.white10),
    borderRadius: moderateScale(16),
    borderWidth: 1,
    marginTop: verticalScale(12),
    padding: horizontalScale(14),
  },
  detailTitle: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(13),
    marginBottom: verticalScale(8),
  },
  flex: {
    flex: 1,
  },
  helperText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
  },
  heroMetaRow: {
    alignItems: 'flex-start',
    gap: verticalScale(10),
    marginBottom: verticalScale(12),
  },
  primaryButton: {
    marginTop: verticalScale(18),
  },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: horizontalScale(12),
    paddingVertical: verticalScale(8),
  },
  statusBadgeText: {
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(10),
    letterSpacing: 0.3,
  },
}));

export default CaravanItemFormScreen;
