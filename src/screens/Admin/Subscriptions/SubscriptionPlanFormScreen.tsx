import React, { useEffect, useMemo, useState } from 'react';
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
  createSubscriptionPlan,
  getSubscriptionPlans,
  getRoles,
} from '../../../services/admin/subscriptionManagement/subscriptionManagement.service';
import { getStoreProducts } from '../../../services/admin/caravanManagement/caravanManagement.service';
import {
  AdminSubscriptionPlan,
  AdminRole,
  SubscriptionDuration,
} from '../../../services/admin/subscriptionManagement/subscriptionManagement.types';
import { SubscriptionManagementStackParamList } from '../../../navigations/types';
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

type Props = NativeStackScreenProps<
  SubscriptionManagementStackParamList,
  'SubscriptionPlanForm'
>;

type PlanFormState = {
  name: string;
  storeProductId: string;
  duration: SubscriptionDuration;
  roleToAssignId: string;
  tierLevel: string;
};

const DURATION_OPTIONS = [
  { id: 'MONTHLY', title: 'Monthly', subtitle: 'Renewed every month.' },
  { id: 'LIFETIME', title: 'Lifetime', subtitle: 'One-time purchase, never expires.' },
];

const INITIAL_FORM: PlanFormState = {
  name: '',
  storeProductId: '',
  duration: 'MONTHLY',
  roleToAssignId: '',
  tierLevel: '1',
};

const SubscriptionPlanFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const isEdit = route.params.mode === 'edit';
  const editingPlanId = isEdit ? route.params.subscriptionPlanId : undefined;

  const [form, setForm] = useState<PlanFormState>(INITIAL_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [durationModalVisible, setDurationModalVisible] = useState(false);
  const [roleModalVisible, setRoleModalVisible] = useState(false);
  const [storeProductModalVisible, setStoreProductModalVisible] = useState(false);

  const [roles, setRoles] = useState<AdminRole[]>([]);
  const [rolesError, setRolesError] = useState<string | null>(null);
  const [storeProducts, setStoreProducts] = useState<
    Array<{ id: string; managementName?: string | null; googleProductId: string }>
  >([]);

  useEffect(() => {
    let active = true;

    const loadResources = async () => {
      try {
        setLoading(true);
        // Roller ayrı yüklenir: `/roles` sunucuda bağlı değilken ürün listesi
        // de düşmesin; rol alanı "bağlı değil" der (sahte liste yok).
        const [rolesResult, productsData] = await Promise.all([
          getRoles().then(
            data => ({ data, error: null as string | null }),
            error => ({
              data: [] as AdminRole[],
              error: resolveErrorMessage(error, 'Roles could not be loaded.'),
            }),
          ),
          getStoreProducts(),
        ]);

        if (!active) return;

        setRoles(rolesResult.data);
        setRolesError(rolesResult.error);
        setStoreProducts(productsData);

        if (isEdit && editingPlanId) {
          const plans = await getSubscriptionPlans();
          const plan = plans.find((p: AdminSubscriptionPlan) => p.id === editingPlanId);
          if (plan && active) {
            setForm({
              name: plan.name,
              storeProductId: plan.storeProductId || '',
              duration: plan.duration,
              roleToAssignId: plan.roleToAssignId,
              tierLevel: String(plan.tierLevel),
            });
          }
        }

        setErrorMessage(null);
      } catch (error) {
        if (active) {
          setErrorMessage(resolveErrorMessage(error, 'Form resources could not be loaded.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadResources();
    return () => {
      active = false;
    };
  }, [editingPlanId, isEdit]);

  const durationLabel = useMemo(
    () => DURATION_OPTIONS.find(o => o.id === form.duration)?.title || 'Select duration',
    [form.duration],
  );

  const roleLabel = useMemo(
    () =>
      rolesError
        ? 'Not connected'
        : roles.find(role => role.id === form.roleToAssignId)?.name || 'Select role',
    [form.roleToAssignId, roles, rolesError],
  );

  const storeProductLabel = useMemo(
    () =>
      storeProducts.find(p => p.id === form.storeProductId)?.managementName ||
      storeProducts.find(p => p.id === form.storeProductId)?.googleProductId ||
      'Select store product',
    [form.storeProductId, storeProducts],
  );

  const updateField = <K extends keyof PlanFormState>(field: K, value: PlanFormState[K]) => {
    setForm(previous => ({ ...previous, [field]: value }));
  };

  const validateForm = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!form.storeProductId) return 'Store product is required.';
    if (rolesError) return rolesError;
    if (!form.roleToAssignId) return 'Role is required.';
    const tier = Number(form.tierLevel);
    if (!tier || tier < 1) return 'Tier level must be at least 1.';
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
      await createSubscriptionPlan({
        name: form.name.trim(),
        storeProductId: form.storeProductId,
        duration: form.duration,
        roleToAssignId: form.roleToAssignId,
        tierLevel: Number(form.tierLevel),
      });

      Alert.alert('Saved', 'Subscription plan created successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert(
        'Save Failed',
        resolveErrorMessage(error, 'Subscription plan could not be saved.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const roleOptions = roles.map(role => ({
    id: role.id,
    title: role.name,
    subtitle: role.status,
  }));

  const storeProductOptions = storeProducts.map(p => ({
    id: p.id,
    title: p.managementName || p.googleProductId,
    subtitle: p.googleProductId,
  }));

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title={isEdit ? 'View Plan' : 'Create Plan'}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Create Plan', body: 'Define a new subscription plan by linking a store product to a role.' },
          { title: 'Store Product', body: 'Select the IAP product that users will purchase. Must be configured in both App Store and Play Store.' },
          { title: 'Role to Assign', body: 'When a user subscribes to this plan, they automatically receive this role, granting associated permissions.' },
          { title: 'Tier Level', body: 'Numeric tier for plan hierarchy. Higher tiers override lower ones for feature access.' },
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
            title={isEdit ? 'Plan details' : 'Create subscription plan'}
            description="Define a subscription plan that links a store product to a user role."
            theme={theme}
          />

          {loading ? (
            <StateCard
              theme={theme}
              title="Loading"
              description="Form resources are being loaded."
              loading
            />
          ) : null}

          {!loading && errorMessage ? (
            <StateCard theme={theme} title="Unavailable" description={errorMessage} />
          ) : null}

          {!loading && !errorMessage ? (
            <>
              <SectionCard
                title="Plan Info"
                subtitle="Core plan fields."
                theme={theme}
              >
                <InputField
                  label="Name"
                  value={form.name}
                  onChangeText={value => updateField('name', value)}
                  placeholder="Enter plan name"
                  theme={theme}
                  editable={!isEdit}
                />
                <SelectField
                  label="Duration"
                  value={durationLabel}
                  placeholder="Select duration"
                  theme={theme}
                  onPress={() => !isEdit && setDurationModalVisible(true)}
                  disabled={isEdit}
                />
                <InputField
                  label="Tier Level"
                  value={form.tierLevel}
                  onChangeText={value => updateField('tierLevel', value.replace(/[^0-9]/g, ''))}
                  placeholder="1"
                  keyboardType="numeric"
                  theme={theme}
                  editable={!isEdit}
                />
              </SectionCard>

              <SectionCard
                title="Linked Resources"
                subtitle="Store product and role assignment."
                theme={theme}
              >
                <SelectField
                  label="Store Product"
                  value={storeProductLabel}
                  placeholder="Select store product"
                  theme={theme}
                  onPress={() => !isEdit && setStoreProductModalVisible(true)}
                  disabled={isEdit}
                />
                <SelectField
                  label="Role to Assign"
                  value={roleLabel}
                  placeholder="Select role"
                  theme={theme}
                  onPress={() => !isEdit && !rolesError && setRoleModalVisible(true)}
                  disabled={isEdit || !!rolesError}
                />
              </SectionCard>

              {rolesError ? (
                <StateCard theme={theme} title="Roles not connected" description={rolesError} />
              ) : null}

              {!isEdit ? (
                <Button
                  label="Create Plan"
                  onPress={handleSubmit}
                  loading={submitting}
                  style={[styles.primaryButton]}
                />
              ) : null}
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={durationModalVisible}
        title="Select Duration"
        options={DURATION_OPTIONS}
        selectedId={form.duration}
        onSelect={value => updateField('duration', value as SubscriptionDuration)}
        onClose={() => setDurationModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={roleModalVisible}
        title="Select Role"
        options={roleOptions}
        selectedId={form.roleToAssignId}
        onSelect={value => updateField('roleToAssignId', value)}
        onClose={() => setRoleModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={storeProductModalVisible}
        title="Select Store Product"
        options={storeProductOptions}
        selectedId={form.storeProductId}
        onSelect={value => updateField('storeProductId', value)}
        onClose={() => setStoreProductModalVisible(false)}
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
  primaryButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
  },
}));

export default SubscriptionPlanFormScreen;
