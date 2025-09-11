import React, { useMemo, useState } from 'react';
import AppContainer from '../../components/AppContainer';
import { useTranslation } from 'react-i18next';
import Button from '../../components/Button';
import { horizontalScale, verticalScale } from '../../utils/metrics';
import ProgressBar from './ProgressBar';
import styles from './styles';
import { View } from 'react-native';
import Spacer from '../../components/Spacer';
import Username from './Username';

type Step = 'username' | 'avatar' | 'story';

const STEPS: Step[] = ['username', 'avatar', 'story'];
const PERCENT_MAP: Record<Step, number> = {
  username: 10,
  avatar: 50,
  story: 100,
};

const StoryboardScreen = () => {
  const { t } = useTranslation(undefined, { keyPrefix: 'storyboard' });
  const [stepIndex, setStepIndex] = useState(0); // 0: username, 1: avatar, 2: story

  const step = STEPS[stepIndex];
  const percent = useMemo(() => PERCENT_MAP[step], [step]);

  const [username, setUsername] = useState('CryptoHighway');

  const handleContinue = () => {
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
      </View>
      <Button label={t('button')} onPress={handleContinue} />
      <Spacer height={verticalScale(28)} />
    </AppContainer>
  );
};

export default StoryboardScreen;
