import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { CaravanManagementStackParamList } from '../../../navigations/types';
import {
  createStoreProduct,
  getStoreProduct,
  updateStoreProduct,
} from '../../../services/admin/caravanManagement/caravanManagement.service';
import {
  AdminStoreProduct,
  ProductType,
  StoreProductStatus,
} from '../../../services/admin/caravanManagement/caravanManagement.types';
import {
  AdminHeader,
  HeroCard,
  InputField,
  SectionCard,
  StateCard,
  resolveErrorMessage,
} from './CaravanAdminShared';
import {
  horizontalScale,
  verticalScale,
} from '../../../utils/metrics';

type Props = NativeStackScreenProps<
  CaravanManagementStackParamList,
  'StoreProductForm'
>;

type FormState = {
  internalId: string;
  googleProductId: string;
  appleProductId: string;
  productType: ProductType;
  managementName: string;
  status: StoreProductStatus;
  priceTier: string;
};

const DEFAULT_FORM: FormState = {
  internalId: '',
  googleProductId: '',
  appleProductId: '',
  productType: 'CONSUMABLE',
  managementName: '',
  status: 'ACTIVE',
  priceTier: '',
};

const mapProductToForm = (item: AdminStoreProduct): FormState => ({
  internalId: item.internalId ?? '',
  googleProductId: item.googleProductId,
  appleProductId: item.appleProductId,
  productType: item.productType,
  managementName: item.managementName ?? '',
  status: item.status,
  priceTier: item.priceTier,
});

const StoreProductFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const isEditMode = route.params.mode === 'edit';
  const editStoreProductId =
    route.params.mode === 'edit' ? route.params.storeProductId : undefined;
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditMode) {
      return;
    }

    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const item = await getStoreProduct(editStoreProductId as string);
        if (!active) {
          return;
        }
        setForm(mapProductToForm(item));
      } catch (error) {
        if (!active) {
          return;
        }
        setErrorMessage(
          resolveErrorMessage(error, 'Store product could not be loaded.'),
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
  }, [editStoreProductId, isEditMode, route.params]);

  const title = useMemo(
    () => (isEditMode ? 'Edit Store Product' : 'Create Store Product'),
    [isEditMode],
  );

  const setField = (key: keyof FormState, value: string) => {
    setForm(previous => ({ ...previous, [key]: value as never }));
  };

  const validate = () => {
    if (!form.internalId.trim()) {
      return 'Internal ID is required.';
    }
    if (!form.googleProductId.trim()) {
      return 'Google product ID is required.';
    }
    if (!form.appleProductId.trim()) {
      return 'Apple product ID is required.';
    }
    if (!form.managementName.trim()) {
      return 'Management name is required.';
    }
    if (!form.priceTier.trim()) {
      return 'Price tier is required.';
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
      const payload = {
        internalId: form.internalId.trim(),
        googleProductId: form.googleProductId.trim(),
        appleProductId: form.appleProductId.trim(),
        productType: form.productType,
        managementName: form.managementName.trim(),
        status: form.status,
        priceTier: form.priceTier.trim(),
      };

      if (isEditMode) {
        await updateStoreProduct(editStoreProductId as string, {
          googleProductId: payload.googleProductId,
          appleProductId: payload.appleProductId,
          productType: payload.productType,
          managementName: payload.managementName,
          status: payload.status,
          priceTier: payload.priceTier,
        });
      } else {
        await createStoreProduct(payload);
      }

      Alert.alert(
        'Success',
        isEditMode
          ? 'Store product updated successfully.'
          : 'Store product created successfully.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      Alert.alert(
        'Error',
        resolveErrorMessage(error, 'Store product could not be saved.'),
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
          { title: 'Store Product Form', body: 'Create or edit an in-app purchase product definition.' },
          { title: 'Product IDs', body: 'Apple Product ID and Google Product ID must exactly match the IDs configured in App Store Connect and Google Play Console.' },
          { title: 'Price Tier', body: 'Set the price tier and default price. The actual price shown to users is determined by the store platform.' },
        ]}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {loading ? (
            <StateCard
              theme={theme}
              title="Loading store product"
              description="Current data is being loaded from the backend."
              loading
            />
          ) : errorMessage ? (
            <StateCard
              theme={theme}
              title="Store product unavailable"
              description={errorMessage}
            />
          ) : (
            <>
              <HeroCard
                title={title}
                description="Keep store product identifiers aligned with app store purchases and backend references."
                theme={theme}
              />
              <SectionCard
                title="Product Identity"
                subtitle="These values define the shared store product record."
                theme={theme}
              >
                <InputField
                  label="Internal ID"
                  value={form.internalId}
                  onChangeText={value => setField('internalId', value)}
                  editable={!isEditMode}
                  placeholder="topup_usd_10"
                  theme={theme}
                />
                <InputField
                  label="Management Name"
                  value={form.managementName}
                  onChangeText={value => setField('managementName', value)}
                  placeholder="USD Top-Up 10"
                  theme={theme}
                />
                <InputField
                  label="Product Type"
                  value={form.productType}
                  onChangeText={value =>
                    setField('productType', value.toUpperCase())
                  }
                  placeholder="CONSUMABLE | NON_CONSUMABLE | SUBSCRIPTION"
                  theme={theme}
                />
                <InputField
                  label="Status"
                  value={form.status}
                  onChangeText={value => setField('status', value.toUpperCase())}
                  placeholder="ACTIVE | INACTIVE"
                  theme={theme}
                />
                <InputField
                  label="Price Tier"
                  value={form.priceTier}
                  onChangeText={value => setField('priceTier', value)}
                  placeholder="Tier 3"
                  theme={theme}
                />
              </SectionCard>
              <SectionCard
                title="Platform Product IDs"
                subtitle="Both platform identifiers are required by the backend schema."
                theme={theme}
              >
                <InputField
                  label="Google Product ID"
                  value={form.googleProductId}
                  onChangeText={value => setField('googleProductId', value)}
                  placeholder="com.cryptohighway.topup.usd10"
                  theme={theme}
                />
                <InputField
                  label="Apple Product ID"
                  value={form.appleProductId}
                  onChangeText={value => setField('appleProductId', value)}
                  placeholder="com.cryptohighway.topup.usd10"
                  theme={theme}
                />
              </SectionCard>
              <Button
                label={isEditMode ? 'Update Store Product' : 'Create Store Product'}
                onPress={handleSubmit}
                loading={submitting}
                style={[styles.primaryButton]}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: verticalScale(40),
    paddingHorizontal: horizontalScale(20),
  },
  flex: {
    flex: 1,
  },
  primaryButton: {
    marginTop: verticalScale(18),
  },
});

export default StoreProductFormScreen;

