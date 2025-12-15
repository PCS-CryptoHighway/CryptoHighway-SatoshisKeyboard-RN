import React, { useCallback, useEffect, useMemo, useState } from 'react';
import AppContainer from '../../components/AppContainer';
import { useTranslation } from 'react-i18next';
import Button from '../../components/Button';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import ProgressBar from './ProgressBar';
import styles from './styles';
import { ImageSourcePropType, Platform, View } from 'react-native';
import Spacer from '../../components/Spacer';
import Username, { validateUsername } from './Username';
import AvatarSelect from './AvatarSelect';
import Storyboard from './Storyboard';
import { AuthParamList } from '../../navigations/types';
import { useAuthStore } from '../../store/authStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createProfile } from '../../services/profile/profile.service';
import { useCheckUsername } from '../../hook/profile/useCheckUsername';

type Step = 'username' | 'avatar' | 'story';

const STEPS: Step[] = ['username', 'avatar', 'story'];
const PERCENT_MAP: Record<Step, number> = {
  username: 10,
  avatar: 50,
  story: 100,
};

// Google'dan gelen ismi username formatına çevir (boşlukları kaldır, küçük harf yap)
const sanitizeGoogleName = (name?: string): string => {
  if (!name) return '';
  return name.replace(/\s+/g, '').toLowerCase().slice(0, 30);
};

type StoryboardScreenProps = NativeStackScreenProps<
  AuthParamList,
  'Storyboard'
>;

const StoryboardScreen: React.FC<StoryboardScreenProps> = ({ route }) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'storyboard' });
  const [stepIndex, setStepIndex] = useState(0);
  const { name } = route.params;

  const step = STEPS[stepIndex];
  const percent = useMemo(() => PERCENT_MAP[step], [step]);
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);

  const [username, setUsername] = useState(sanitizeGoogleName(name));
  const [selectedAvatar, setSelectedAvatar] = useState<string | undefined>(
    undefined,
  );

  console.log('selectedAvatar', selectedAvatar);

  const [isUsernameValid, setIsUsernameValid] = useState(
    () => validateUsername(sanitizeGoogleName(name)).isValid,
  );
  const [storyDisabled, setStoryDisabled] = useState(false);
  const [usernameServerError, setUsernameServerError] = useState<string>();

  const checkUsernameMutation = useCheckUsername();

  const onUsernameValidChange = useCallback((isValid: boolean) => {
    setIsUsernameValid(isValid);
  }, []);

  // Button disabled durumu step'e göre belirlenir
  const disabled = useMemo(() => {
    if (step === 'username') return !isUsernameValid;
    if (step === 'story') return storyDisabled;
    return false;
  }, [step, isUsernameValid, storyDisabled]);

  useEffect(() => {
    if (step === 'story') setStoryDisabled(true);
  }, [step]);

  const handleContinue = async () => {
    if (step === 'username') {
      if (!isUsernameValid) return;
      setUsernameServerError(undefined);
      try {
        const res = await checkUsernameMutation.mutateAsync(username);
        if (res.exists) {
          setUsernameServerError(t('username.taken'));
          return;
        }
      } catch (error) {
        console.error('[Storyboard] checkUsername failed', { error, username });
        setUsernameServerError(t('username.error'));
        return;
      }
    }

    if (step === 'story') {
      const { data, error } = await createProfile({
        username,
        platform: Platform.OS.toUpperCase(),
        avatarUrl: selectedAvatar ?? undefined,
        name,
      });
      if (error) return;
      setAuthenticated(true);
    }
    if (stepIndex < STEPS.length - 1) {
      setStepIndex(prev => prev + 1);
    }
  };

  return (
    <AppContainer paddingHorizontal={horizontalScale(16)}>
      <Spacer height={verticalScale(16)} />
      <ProgressBar percent={percent} />
      <Spacer height={verticalScale(16)} />
      <View style={styles.container}>
        {step === 'username' && (
          <Username
            value={username}
            onChange={setUsername}
            onValidChange={onUsernameValidChange}
            serverError={usernameServerError}
          />
        )}
        {step === 'avatar' && (
          <AvatarSelect
            value={username}
            onChange={setUsername}
            onAvatarChange={({ url }) => {
              setSelectedAvatar(url);
            }}
          />
        )}
        {step === 'story' && (
          <Storyboard onSequenceEnd={() => setStoryDisabled(false)} />
        )}
      </View>
      <Button
        disabled={disabled}
        label={t('button')}
        onPress={handleContinue}
      />
      <Spacer height={verticalScale(28)} />
    </AppContainer>
  );
};

export default StoryboardScreen;
