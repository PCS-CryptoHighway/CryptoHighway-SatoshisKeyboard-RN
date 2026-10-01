import React, { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import Button from '../../../components/Button';
import { useTheme } from '../../../providers/ThemeProvider/ThemeProvider';
import { ekranStili, useRenk } from '../../../sk/ekran/tema';
import { K } from '../../../sk/ekran/klasik';
import {
  createAppInfo,
  getAllAppInfo,
  updateAppInfo,
} from '../../../services/admin/appVersionManagement/appVersionManagement.service';
import { AdminAppInfo } from '../../../services/admin/appVersionManagement/appVersionManagement.types';
import {
  AdminHeader,
  HeroCard,
  InputField,
  MetricChip,
  SectionCard,
  StateCard,
  resolveErrorMessage,
} from '../Caravan/CaravanAdminShared';
import {
  horizontalScale,
  moderateScale,
  verticalScale,
} from '../../../utils/metrics';

const AppVersionManagementScreen = () => {
  const { theme } = useTheme();
  const r = useRenk();
  const styles = useStyles();
  const navigation = useNavigation<any>();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // iOS state
  const [iosExists, setIosExists] = useState(false);
  const [iosMinVersion, setIosMinVersion] = useState('');
  const [iosCurrentVersion, setIosCurrentVersion] = useState('');

  // Android state
  const [androidExists, setAndroidExists] = useState(false);
  const [androidMinVersion, setAndroidMinVersion] = useState('');
  const [androidCurrentVersion, setAndroidCurrentVersion] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const infos = await getAllAppInfo();

      const ios = infos.find(i => i.platform === 'IOS');
      if (ios) {
        setIosExists(true);
        setIosMinVersion(ios.minVersion);
        setIosCurrentVersion(ios.currentVersion);
      } else {
        setIosExists(false);
        setIosMinVersion('');
        setIosCurrentVersion('');
      }

      const android = infos.find(i => i.platform === 'ANDROID');
      if (android) {
        setAndroidExists(true);
        setAndroidMinVersion(android.minVersion);
        setAndroidCurrentVersion(android.currentVersion);
      } else {
        setAndroidExists(false);
        setAndroidMinVersion('');
        setAndroidCurrentVersion('');
      }
    } catch (error) {
      setErrorMessage(
        resolveErrorMessage(error, 'App version info could not be loaded.'),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  const handleSave = async (platform: 'ios' | 'android') => {
    const isIos = platform === 'ios';
    const exists = isIos ? iosExists : androidExists;
    const minVersion = isIos ? iosMinVersion : androidMinVersion;
    const currentVersion = isIos ? iosCurrentVersion : androidCurrentVersion;
    const label = isIos ? 'iOS' : 'Android';

    if (!minVersion.trim() || !currentVersion.trim()) {
      Alert.alert('Validation Error', `Both version fields are required for ${label}.`);
      return;
    }

    Alert.alert(
      'Confirm Save',
      `Update ${label} versions?\n\nMin: ${minVersion}\nCurrent: ${currentVersion}\n\nUsers below min version will be forced to update.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: async () => {
            try {
              setSubmitting(true);
              if (exists) {
                await updateAppInfo(platform, {
                  minVersion: minVersion.trim(),
                  currentVersion: currentVersion.trim(),
                });
              } else {
                await createAppInfo({
                  platform: platform,
                  minVersion: minVersion.trim(),
                  currentVersion: currentVersion.trim(),
                });
                if (isIos) setIosExists(true);
                else setAndroidExists(true);
              }
              Alert.alert('Success', `${label} version info saved.`);
            } catch (error) {
              Alert.alert(
                'Save Failed',
                resolveErrorMessage(error, `${label} version could not be saved.`),
              );
            } finally {
              setSubmitting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: r('zemin', K.black2) }]}>
      <AdminHeader
        title="App Version"
        onBack={() => navigation.goBack()}
        guide={[
          { title: 'App Version Management', body: 'Control minimum and current app versions for iOS and Android platforms.' },
          { title: 'Minimum Version', body: 'Users running a version below this will be forced to update. Use semantic versioning (e.g. 1.2.0).' },
          { title: 'Current Version', body: 'The latest available version in the app stores. Used to show update prompts for users on older versions.' },
          { title: 'Force Update', body: 'When minVersion is raised, all users on older versions will see a mandatory update screen and cannot use the app until they update.' },
          { title: 'Caution', body: 'Changing minVersion affects all users immediately. Make sure the new version is already published in the stores before raising it.' },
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
            title="App Version Control"
            description="Manage minimum required and current app versions per platform. Raising the minimum version triggers force update for all users below that version."
            theme={theme}
          >
            {!loading ? (
              <View style={styles.metricsRow}>
                <MetricChip
                  label="iOS"
                  value={iosExists ? iosCurrentVersion : 'Not set'}
                  theme={theme}
                />
                <MetricChip
                  label="Android"
                  value={androidExists ? androidCurrentVersion : 'Not set'}
                  theme={theme}
                />
              </View>
            ) : null}
          </HeroCard>

          {loading ? (
            <StateCard
              theme={theme}
              title="Loading version info"
              description="App version data is being fetched."
              loading
            />
          ) : null}

          {!loading && errorMessage ? (
            <StateCard
              theme={theme}
              title="Version info unavailable"
              description={errorMessage}
            />
          ) : null}

          {!loading && !errorMessage ? (
            <>
              <SectionCard
                title="iOS"
                subtitle={iosExists ? 'Update iOS version info.' : 'iOS not configured yet. Set initial versions.'}
                theme={theme}
              >
                <InputField
                  label="Minimum Version"
                  value={iosMinVersion}
                  onChangeText={setIosMinVersion}
                  placeholder="1.0.0"
                  theme={theme}
                />
                <InputField
                  label="Current Version"
                  value={iosCurrentVersion}
                  onChangeText={setIosCurrentVersion}
                  placeholder="1.0.0"
                  theme={theme}
                />
                <Button
                  label={iosExists ? 'Update iOS' : 'Create iOS'}
                  onPress={() => handleSave('ios')}
                  loading={submitting}
                  style={[styles.saveButton]}
                />
              </SectionCard>

              <SectionCard
                title="Android"
                subtitle={androidExists ? 'Update Android version info.' : 'Android not configured yet. Set initial versions.'}
                theme={theme}
              >
                <InputField
                  label="Minimum Version"
                  value={androidMinVersion}
                  onChangeText={setAndroidMinVersion}
                  placeholder="1.0.0"
                  theme={theme}
                />
                <InputField
                  label="Current Version"
                  value={androidCurrentVersion}
                  onChangeText={setAndroidCurrentVersion}
                  placeholder="1.0.0"
                  theme={theme}
                />
                <Button
                  label={androidExists ? 'Update Android' : 'Create Android'}
                  onPress={() => handleSave('android')}
                  loading={submitting}
                  style={[styles.saveButton]}
                />
              </SectionCard>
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
  metricsRow: {
    flexDirection: 'row',
    gap: horizontalScale(10),
    flexWrap: 'wrap',
  },
  saveButton: {
    backgroundColor: r('vurgu', K.primary),
    borderRadius: moderateScale(18),
    marginTop: verticalScale(8),
  },
}));

export default AppVersionManagementScreen;
