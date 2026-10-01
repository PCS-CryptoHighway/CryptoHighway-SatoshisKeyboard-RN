import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import { CaravanManagementStackParamList } from '../../../navigations/types';
import {
  createTopUp,
  getStoreProducts,
  getTopUp,
  updateTopUp,
} from '../../../services/admin/caravanManagement/caravanManagement.service';
import { AdminStoreProduct } from '../../../services/admin/caravanManagement/caravanManagement.types';
import {
  AdminHeader,
  HeroCard,
  InputField,
  SectionCard,
  SelectField,
  SelectionModal,
  StateCard,
  resolveErrorMessage,
  sanitizeNumberInput,
} from './CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

type Props = NativeStackScreenProps<
  CaravanManagementStackParamList,
  'TopUpForm'
>;

type FormState = {
  storeProductId: string;
  currency: string;
  amount: string;
};

const DEFAULT_FORM: FormState = {
  storeProductId: '',
  currency: '',
  amount: '',
};

const TopUpFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const isEditMode = route.params.mode === 'edit';
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [storeProducts, setStoreProducts] = useState<AdminStoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [currentProductMeta, setCurrentProductMeta] = useState<{
    googleProductId?: string;
    appleProductId?: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setErrorMessage(null);
        const [products, topUp] = await Promise.all([
          getStoreProducts(),
          isEditMode ? getTopUp(route.params.topUpId) : Promise.resolve(null),
        ]);
        if (!active) {
          return;
        }
        setStoreProducts(products);
        if (topUp) {
          setForm({
            storeProductId: '',
            currency: topUp.currency,
            amount: topUp.amount,
          });
          setCurrentProductMeta({
            googleProductId: topUp.googleProductId,
            appleProductId: topUp.appleProductId,
          });
        }
      } catch (error) {
        if (!active) {
          return;
        }
        setErrorMessage(resolveErrorMessage(error, 'Top-up form could not be prepared.'));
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
    () => (isEditMode ? 'Edit Top-Up' : 'Create Top-Up'),
    [isEditMode],
  );

  const selectedProduct = storeProducts.find(
    item => item.id === form.storeProductId,
  );

  const selectedProductLabel = selectedProduct
    ? `${selectedProduct.managementName || selectedProduct.internalId || 'Store Product'}\nGoogle: ${selectedProduct.googleProductId}\nApple: ${selectedProduct.appleProductId}`
    : '';

  const validate = () => {
    if (!isEditMode && !form.storeProductId.trim()) {
      return 'Store product selection is required.';
    }
    if (!form.currency.trim()) {
      return 'Currency is required.';
    }
    if (!form.amount.trim()) {
      return 'Amount is required.';
    }
    if (Number.isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      return 'Amount must be a positive numeric string.';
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
        await updateTopUp(route.params.topUpId, {
          currency: form.currency.trim(),
          amount: form.amount.trim(),
        });
      } else {
        await createTopUp({
          storeProductId: form.storeProductId.trim(),
          currency: form.currency.trim(),
          amount: form.amount.trim(),
        });
      }
      Alert.alert(
        'Success',
        isEditMode ? 'Top-up updated successfully.' : 'Top-up created successfully.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (error) {
      Alert.alert('Error', resolveErrorMessage(error, 'Top-up could not be saved.'));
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
          { title: 'Top-Up Form', body: 'Create or edit a currency top-up pack.' },
          { title: 'Required Fields', body: 'Name, store product, and currency amount are required. The store product determines pricing.' },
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
              title="Loading top-up form"
              description="Fetching store products and current top-up data."
              loading
            />
          ) : errorMessage ? (
            <StateCard
              theme={theme}
              title="Top-up unavailable"
              description={errorMessage}
            />
          ) : (
            <>
              <HeroCard
                title={title}
                description="Top-ups connect a store product to a currency and amount string expected by the backend."
                theme={theme}
              >
                {selectedProduct ? (
                  <Text
                    style={[
                      styles.helperText,
                      { color: r('metinYumusak', K.textMutedDark) },
                    ]}
                  >
                    {selectedProductLabel}
                  </Text>
                ) : currentProductMeta ? (
                  <Text
                    style={[
                      styles.helperText,
                      { color: r('metinYumusak', K.textMutedDark) },
                    ]}
                  >
                    Current product\nGoogle: {currentProductMeta.googleProductId || 'Not available'}\nApple: {currentProductMeta.appleProductId || 'Not available'}
                  </Text>
                ) : null}
              </HeroCard>
              <SectionCard
                title="Top-Up Data"
                subtitle="Use a valid store product selection and keep amount as the string accepted by the backend schema."
                theme={theme}
              >
                <SelectField
                  label="Store Product"
                  value={selectedProductLabel || (isEditMode ? 'Linked product is read-only in edit mode' : '')}
                  placeholder="Select a store product"
                  theme={theme}
                  disabled={isEditMode}
                  onPress={() => setPickerVisible(true)}
                />
                <InputField
                  label="Currency"
                  value={form.currency}
                  onChangeText={value =>
                    setForm(previous => ({ ...previous, currency: value.toUpperCase() }))
                  }
                  placeholder="USD | GOLD | PCS"
                  theme={theme}
                />
                <InputField
                  label="Amount"
                  value={form.amount}
                  onChangeText={value =>
                    setForm(previous => ({
                      ...previous,
                      amount: sanitizeNumberInput(value),
                    }))
                  }
                  keyboardType="decimal-pad"
                  placeholder="10"
                  theme={theme}
                />
              </SectionCard>
              <Button
                label={isEditMode ? 'Update Top-Up' : 'Create Top-Up'}
                onPress={handleSubmit}
                loading={submitting}
                style={[styles.primaryButton]}
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={pickerVisible}
        title="Select Store Product"
        selectedId={form.storeProductId}
        theme={theme}
        onClose={() => setPickerVisible(false)}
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
  helperText: {
    fontFamily: 'Inter-Regular',
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
  },
  primaryButton: {
    marginTop: verticalScale(18),
  },
});

export default TopUpFormScreen;


