import React, { useEffect, useMemo, useState } from 'react';
import AppContainer from '../../components/AppContainer';
import { useTranslation } from 'react-i18next';
import Button from '../../components/Button';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import ProgressBar from './ProgressBar';
import styles from './styles';
import { ImageSourcePropType, Platform, View } from 'react-native';
import Spacer from '../../components/Spacer';
import Username from './Username';
import AvatarSelect from './AvatarSelect';
import Storyboard from './Storyboard';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { AuthParamList, RootStackParamList } from '../../navigations/types';
import { useAuthStore } from '../../store/authStore';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createProfile } from '../../services/profile/profile.service';

type Step = 'username' | 'avatar' | 'story';

const STEPS: Step[] = ['username', 'avatar', 'story'];
const PERCENT_MAP: Record<Step, number> = {
  username: 10,
  avatar: 50,
  story: 100,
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

  const [username, setUsername] = useState(name);
  const [selectedAvatar, setSelectedAvatar] =
    useState<ImageSourcePropType | null>(null);

  const [disabled, setDisabled] = useState<boolean>(false);

  useEffect(() => {
    if (step === 'story') setDisabled(true);
  }, [step]);

  const handleContinue = async () => {
    if (step === 'story') {
      const { data, error } = await createProfile({
        username,
        platform: Platform.OS,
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
          <Username value={username} onChange={setUsername} />
        )}
        {step === 'avatar' && (
          <AvatarSelect
            value={username}
            onChange={setUsername}
            onAvatarChange={({ image }) => {
              setSelectedAvatar(image);
            }}
          />
        )}
        {step === 'story' && (
          <Storyboard onSequenceEnd={() => setDisabled(false)} />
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
