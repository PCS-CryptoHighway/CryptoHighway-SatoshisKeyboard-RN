import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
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
  getSubscriptionPlans,
  getAdminUserSubscriptions,
  createUserSubscription,
  updateUserSubscription,
  searchUsers,
} from '../../../services/admin/subscriptionManagement/subscriptionManagement.service';
import {
  AdminSubscriptionPlan,
  AdminUserSubscription,
  SubscriptionStatus,
  PaymentProvider,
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
  'UserSubscriptionForm'
>;

type CreateFormState = {
  userId: string;
  userLabel: string;
  subscriptionPlanId: string;
  platform: PaymentProvider;
  isAutoRenewing: boolean;
};

type EditFormState = {
  status: SubscriptionStatus;
  isAutoRenewing: boolean;
};

const PLATFORM_OPTIONS = [
  { id: 'APPLE', title: 'Apple', subtitle: 'App Store subscription.' },
  { id: 'GOOGLE', title: 'Google', subtitle: 'Play Store subscription.' },
];

const STATUS_OPTIONS = [
  { id: 'ACTIVE', title: 'Active', subtitle: 'Subscription is active.' },
  { id: 'PAST_DUE', title: 'Past Due', subtitle: 'Payment failed, in retry period.' },
  { id: 'GRACE_PERIOD', title: 'Grace Period', subtitle: 'Payment pending, access retained.' },
  { id: 'CANCELED', title: 'Canceled', subtitle: 'Subscription cancelled.' },
  { id: 'EXPIRED', title: 'Expired', subtitle: 'Subscription has expired.' },
];

const AUTO_RENEW_OPTIONS = [
  { id: 'true', title: 'Yes', subtitle: 'Auto-renew enabled.' },
  { id: 'false', title: 'No', subtitle: 'Auto-renew disabled.' },
];

const INITIAL_CREATE_FORM: CreateFormState = {
  userId: '',
  userLabel: '',
  subscriptionPlanId: '',
  platform: 'APPLE',
  isAutoRenewing: false,
};

const INITIAL_EDIT_FORM: EditFormState = {
  status: 'ACTIVE',
  isAutoRenewing: false,
};

const UserSubscriptionFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const isEdit = route.params.mode === 'edit';
  const editingSubId = isEdit ? route.params.userSubscriptionId : undefined;

  const [createForm, setCreateForm] = useState<CreateFormState>(INITIAL_CREATE_FORM);
  const [editForm, setEditForm] = useState<EditFormState>(INITIAL_EDIT_FORM);
  const [existingSub, setExistingSub] = useState<AdminUserSubscription | null>(null);

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [plans, setPlans] = useState<AdminSubscriptionPlan[]>([]);
  const [planModalVisible, setPlanModalVisible] = useState(false);
  const [platformModalVisible, setPlatformModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [autoRenewModalVisible, setAutoRenewModalVisible] = useState(false);

  // User search
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userResults, setUserResults] = useState<
    Array<{ id: string; username: string; email: string }>
  >([]);
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        setLoading(true);
        const plansData = await getSubscriptionPlans();
        if (!active) return;
        setPlans(plansData);

        if (isEdit && editingSubId) {
          const subs = await getAdminUserSubscriptions();
          const sub = subs.find((s: AdminUserSubscription) => s.id === editingSubId);
          if (sub && active) {
            setExistingSub(sub);
            setEditForm({
              status: sub.status,
              isAutoRenewing: sub.isAutoRenewing,
            });
          }
        }

        setErrorMessage(null);
      } catch (error) {
        if (active) {
          setErrorMessage(resolveErrorMessage(error, 'Form data could not be loaded.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [editingSubId, isEdit]);

  const handleSearchUsers = async () => {
    if (!userSearchQuery.trim()) return;
    try {
      setSearching(true);
      const results = await searchUsers(userSearchQuery.trim());
      setUserResults(results);
      setUserModalVisible(true);
    } catch (error) {
      Alert.alert('Search Failed', resolveErrorMessage(error, 'Could not search users.'));
    } finally {
      setSearching(false);
    }
  };

  const planLabel = useMemo(
    () => plans.find(p => p.id === createForm.subscriptionPlanId)?.name || 'Select plan',
    [createForm.subscriptionPlanId, plans],
  );

  const platformLabel = useMemo(
    () =>
      PLATFORM_OPTIONS.find(o => o.id === createForm.platform)?.title || 'Select platform',
    [createForm.platform],
  );

  const statusLabel = useMemo(
    () => STATUS_OPTIONS.find(o => o.id === editForm.status)?.title || 'Select status',
    [editForm.status],
  );

  const autoRenewLabel = useMemo(
    () => {
      const val = isEdit ? editForm.isAutoRenewing : createForm.isAutoRenewing;
      return val ? 'Yes' : 'No';
    },
    [isEdit, editForm.isAutoRenewing, createForm.isAutoRenewing],
  );

  const validateCreateForm = () => {
    if (!createForm.userId) return 'User is required.';
    if (!createForm.subscriptionPlanId) return 'Subscription plan is required.';
    return null;
  };

  const handleCreateSubmit = async () => {
    const validationError = validateCreateForm();
    if (validationError) {
      Alert.alert('Validation Error', validationError);
      return;
    }

    try {
      setSubmitting(true);
      await createUserSubscription({
        userId: createForm.userId,
        subscriptionPlanId: createForm.subscriptionPlanId,
        platform: createForm.platform,
        isAutoRenewing: createForm.isAutoRenewing,
      });

      Alert.alert('Saved', 'Subscription assigned successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert(
        'Save Failed',
        resolveErrorMessage(error, 'Subscription could not be assigned.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async () => {
    if (!editingSubId) return;

    try {
      setSubmitting(true);
      await updateUserSubscription(editingSubId, {
        status: editForm.status,
        isAutoRenewing: editForm.isAutoRenewing,
      });

      Alert.alert('Saved', 'Subscription updated successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert(
        'Save Failed',
        resolveErrorMessage(error, 'Subscription could not be updated.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const planOptions = plans.map(p => ({
    id: p.id,
    title: p.name,
    subtitle: `${p.duration} · Tier ${p.tierLevel}`,
  }));

  const userSelectOptions = userResults.map(u => ({
    id: u.id,
    title: u.username,
    subtitle: u.email,
  }));

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title={isEdit ? 'Edit Subscription' : 'Assign Subscription'}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Assign Mode', body: 'Search for a user, select a plan, and assign the subscription. The user will receive the plan role immediately.' },
          { title: 'Edit Mode', body: 'Change the subscription status or auto-renew setting. Status changes take effect immediately.' },
          { title: 'Platform', body: 'Select Apple or Google to indicate the payment platform. For manual grants, this is informational only.' },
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
            title={isEdit ? 'Update subscription' : 'Assign subscription'}
            description={
              isEdit
                ? 'Change the status or auto-renew setting for this subscription.'
                : 'Search for a user and assign them a subscription plan.'
            }
            theme={theme}
          />

          {loading ? (
            <StateCard
              theme={theme}
              title="Loading"
              description="Form data is being loaded."
              loading
            />
          ) : null}

          {!loading && errorMessage ? (
            <StateCard theme={theme} title="Unavailable" description={errorMessage} />
          ) : null}

          {!loading && !errorMessage && !isEdit ? (
            <>
              <SectionCard title="User" subtitle="Search and select a user." theme={theme}>
                <View style={styles.searchRow}>
                  <View style={styles.searchInput}>
                    <InputField
                      label="Search User"
                      value={userSearchQuery}
                      onChangeText={setUserSearchQuery}
                      placeholder="Username or email"
                      theme={theme}
                    />
                  </View>
                  <Pressable
                    onPress={handleSearchUsers}
                    style={[styles.searchButton, { backgroundColor: r('vurgu', K.primary) }]}
                  >
                    <Text style={styles.searchButtonText}>
                      {searching ? '...' : 'Search'}
                    </Text>
                  </Pressable>
                </View>
                {createForm.userLabel ? (
                  <View style={[styles.selectedUser, { backgroundColor: r('girdi', K.surface2) }]}>
                    <Text style={[styles.selectedUserText, { color: r('metin', K.white2) }]}>
                      {createForm.userLabel}
                    </Text>
                  </View>
                ) : null}
              </SectionCard>

              <SectionCard title="Plan" subtitle="Select a subscription plan." theme={theme}>
                <SelectField
                  label="Subscription Plan"
                  value={planLabel}
                  placeholder="Select plan"
                  theme={theme}
                  onPress={() => setPlanModalVisible(true)}
                />
              </SectionCard>

              <SectionCard title="Details" subtitle="Platform and renewal settings." theme={theme}>
                <SelectField
                  label="Platform"
                  value={platformLabel}
                  placeholder="Select platform"
                  theme={theme}
                  onPress={() => setPlatformModalVisible(true)}
                />
                <SelectField
                  label="Auto-Renew"
                  value={autoRenewLabel}
                  placeholder="Select"
                  theme={theme}
                  onPress={() => setAutoRenewModalVisible(true)}
                />
              </SectionCard>

              <Button
                label="Assign Subscription"
                onPress={handleCreateSubmit}
                loading={submitting}
                style={[styles.primaryButton]}
              />
            </>
          ) : null}

          {!loading && !errorMessage && isEdit && existingSub ? (
            <>
              <SectionCard
                title="Subscription Info"
                subtitle="Current subscription details."
                theme={theme}
              >
                <InputField
                  label="User"
                  value={existingSub.user?.username || existingSub.userId}
                  onChangeText={() => {}}
                  placeholder=""
                  theme={theme}
                  editable={false}
                />
                <InputField
                  label="Plan"
                  value={existingSub.subscriptionPlan?.name || existingSub.subscriptionPlanId}
                  onChangeText={() => {}}
                  placeholder=""
                  theme={theme}
                  editable={false}
                />
                <InputField
                  label="Platform"
                  value={existingSub.platform}
                  onChangeText={() => {}}
                  placeholder=""
                  theme={theme}
                  editable={false}
                />
              </SectionCard>

              <SectionCard
                title="Editable Fields"
                subtitle="Update status and renewal settings."
                theme={theme}
              >
                <SelectField
                  label="Status"
                  value={statusLabel}
                  placeholder="Select status"
                  theme={theme}
                  onPress={() => setStatusModalVisible(true)}
                />
                <SelectField
                  label="Auto-Renew"
                  value={autoRenewLabel}
                  placeholder="Select"
                  theme={theme}
                  onPress={() => setAutoRenewModalVisible(true)}
                />
              </SectionCard>

              <Button
                label="Save Changes"
                onPress={handleEditSubmit}
                loading={submitting}
                style={[styles.primaryButton]}
              />
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <SelectionModal
        visible={userModalVisible}
        title="Select User"
        options={userSelectOptions}
        selectedId={createForm.userId}
        onSelect={value => {
          const user = userResults.find(u => u.id === value);
          setCreateForm(prev => ({
            ...prev,
            userId: value,
            userLabel: user ? `${user.username} (${user.email})` : value,
          }));
        }}
        onClose={() => setUserModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={planModalVisible}
        title="Select Plan"
        options={planOptions}
        selectedId={createForm.subscriptionPlanId}
        onSelect={value =>
          setCreateForm(prev => ({ ...prev, subscriptionPlanId: value }))
        }
        onClose={() => setPlanModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={platformModalVisible}
        title="Select Platform"
        options={PLATFORM_OPTIONS}
        selectedId={createForm.platform}
        onSelect={value =>
          setCreateForm(prev => ({ ...prev, platform: value as PaymentProvider }))
        }
        onClose={() => setPlatformModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={statusModalVisible}
        title="Select Status"
        options={STATUS_OPTIONS}
        selectedId={editForm.status}
        onSelect={value =>
          setEditForm(prev => ({ ...prev, status: value as SubscriptionStatus }))
        }
        onClose={() => setStatusModalVisible(false)}
        theme={theme}
      />
      <SelectionModal
        visible={autoRenewModalVisible}
        title="Auto-Renew"
        options={AUTO_RENEW_OPTIONS}
        selectedId={String(isEdit ? editForm.isAutoRenewing : createForm.isAutoRenewing)}
        onSelect={value => {
          const boolVal = value === 'true';
          if (isEdit) {
            setEditForm(prev => ({ ...prev, isAutoRenewing: boolVal }));
          } else {
            setCreateForm(prev => ({ ...prev, isAutoRenewing: boolVal }));
          }
        }}
        onClose={() => setAutoRenewModalVisible(false)}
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
  searchRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: horizontalScale(10),
  },
  searchInput: {
    flex: 1,
  },
  searchButton: {
    borderRadius: moderateScale(14),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(14),
    marginBottom: verticalScale(2),
  },
  searchButtonText: {
    color: r('vurguUstu', K.white),
    fontFamily: 'Inter-Bold',
    fontSize: moderateScale(14),
  },
  selectedUser: {
    marginTop: verticalScale(8),
    padding: horizontalScale(14),
    borderRadius: moderateScale(14),
    borderWidth: 1,
    borderColor: r('cizgi', K.white10),
  },
  selectedUserText: {
    fontFamily: 'Inter-Medium',
    fontSize: moderateScale(14),
  },
}));

export default UserSubscriptionFormScreen;
