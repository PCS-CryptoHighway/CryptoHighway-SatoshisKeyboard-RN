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
  createGame,
  getGame,
  updateGame,
} from '../../../services/admin/catalogManagement/catalogManagement.service';
import { AdminGameStatus } from '../../../services/admin/catalogManagement/catalogManagement.types';
import { GameManagementStackParamList } from '../../../navigations/types';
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

type Props = NativeStackScreenProps<GameManagementStackParamList, 'GameForm'>;

type GameFormState = {
  name: string;
  description: string;
  status: AdminGameStatus;
  icon: string;
  gameCode: string;
};

const STATUS_OPTIONS = [
  { id: 'ACTIVE', title: 'Active', subtitle: 'Visible and usable across the app.' },
  { id: 'INACTIVE', title: 'Inactive', subtitle: 'Stored but not active in production flows.' },
];

const INITIAL_FORM: GameFormState = {
  name: '',
  description: '',
  status: 'ACTIVE',
  icon: '',
  gameCode: '',
};

const GameFormScreen = ({ route, navigation }: Props) => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const isEdit = route.params.mode === 'edit';
  const editingGameId = isEdit ? route.params.gameId : undefined;
  const [form, setForm] = useState<GameFormState>(INITIAL_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusModalVisible, setStatusModalVisible] = useState(false);

  useEffect(() => {
    if (!isEdit) {
      setForm(INITIAL_FORM);
      setLoading(false);
      return;
    }

    let active = true;

    const loadGame = async () => {
      try {
        setLoading(true);
        if (!editingGameId) {
          throw new Error('Game ID is missing.');
        }

        const game = await getGame(editingGameId);

        if (!active) {
          return;
        }

        setForm({
          name: game.name,
          description: game.description,
          status: game.status,
          icon: game.icon,
          gameCode: game.gameCode,
        });
        setErrorMessage(null);
      } catch (error) {
        if (active) {
          setErrorMessage(resolveErrorMessage(error, 'Game details could not be loaded.'));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadGame();

    return () => {
      active = false;
    };
  }, [editingGameId, isEdit, route.params]);

  const statusLabel = useMemo(
    () => STATUS_OPTIONS.find(option => option.id === form.status)?.title || 'Select status',
    [form.status],
  );

  const updateField = <K extends keyof GameFormState>(field: K, value: GameFormState[K]) => {
    setForm(previous => ({ ...previous, [field]: value }));
  };

  const validateForm = () => {
    if (!form.name.trim()) return 'Name is required.';
    if (!form.description.trim()) return 'Description is required.';
    if (!form.icon.trim()) return 'Icon URL is required.';
    if (!/^https?:\/\//i.test(form.icon.trim())) return 'Icon must be a valid URL.';
    if (!form.gameCode.trim()) return 'Game code is required.';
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
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        status: form.status,
        icon: form.icon.trim(),
        gameCode: form.gameCode.trim(),
      };

      if (isEdit) {
        if (!editingGameId) {
          throw new Error('Game ID is missing.');
        }

        await updateGame(editingGameId, payload);
      } else {
        await createGame(payload);
      }

      Alert.alert('Saved', isEdit ? 'Game updated successfully.' : 'Game created successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Save Failed', resolveErrorMessage(error, 'Game could not be saved.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title={isEdit ? 'Edit Game' : 'Create Game'}
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'Game Form', body: 'Create or update a game record in the catalog.' },
          { title: 'Game Code', body: 'A unique identifier used internally to reference this game. Once set, avoid changing it as other systems may depend on it.' },
          { title: 'Icon URL', body: 'Provide a valid HTTPS URL pointing to the game icon image. This is displayed in the app UI.' },
          { title: 'Status', body: 'Active games are visible to users. Inactive games are hidden but their data is preserved.' },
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
            title={isEdit ? 'Update game record' : 'Create game record'}
            description="Keep the game catalog aligned with the backend contract used by item and feature mappings."
            theme={theme}
          >
            {isEdit ? (
              <View style={styles.referenceRow}>
                <Text style={[styles.referenceLabel, { color: r('soluk', K.textMutedDark) }]}>Status</Text>
                <Text style={[styles.referenceValue, { color: r('metin', K.white2) }]}>{form.status}</Text>
              </View>
            ) : null}
          </HeroCard>

          {loading ? (
            <StateCard
              theme={theme}
              title="Loading game"
              description="Existing game values are being loaded."
              loading
            />
          ) : null}

          {!loading && errorMessage ? (
            <StateCard
              theme={theme}
              title="Game unavailable"
              description={errorMessage}
            />
          ) : null}

          {!loading && !errorMessage ? (
            <>
              <SectionCard
                title="Game Info"
                subtitle="Core record fields required by the backend."
                theme={theme}
              >
                <InputField
                  label="Name"
                  value={form.name}
                  onChangeText={value => updateField('name', value)}
                  placeholder="Enter game name"
                  theme={theme}
                />
                <InputField
                  label="Description"
                  value={form.description}
                  onChangeText={value => updateField('description', value)}
                  placeholder="Describe the game"
                  multiline
                  theme={theme}
                />
                <InputField
                  label="Game Code"
                  value={form.gameCode}
                  onChangeText={value => updateField('gameCode', value)}
                  placeholder="Unique game code"
                  theme={theme}
                />
                <InputField
                  label="Icon URL"
                  value={form.icon}
                  onChangeText={value => updateField('icon', value)}
                  placeholder="https://..."
                  theme={theme}
                />
                <SelectField
                  label="Status"
                  value={statusLabel}
                  placeholder="Select status"
                  theme={theme}
                  onPress={() => setStatusModalVisible(true)}
                />
              </SectionCard>

              <Button
                label={isEdit ? 'Save Changes' : 'Create Game'}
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
        title="Select Game Status"
        options={STATUS_OPTIONS}
        selectedId={form.status}
        onSelect={value => updateField('status', value as AdminGameStatus)}
        onClose={() => setStatusModalVisible(false)}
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

export default GameFormScreen;
