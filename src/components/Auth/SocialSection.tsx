import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { IMAGES } from '../../constants/images';
import React from 'react';
import { horizontalScale } from '../../utils/metrics';
import SocialButton from './SocialButton';
import { useTranslation } from 'react-i18next';
import { signInWithGoogle } from '../../services/auth/auth.service';
import { useAuthStore } from '../../store/authStore';
import { decideNextStep } from '../../utils/handlers';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthParamList } from '../../navigations/types';
import { useNavigation } from '@react-navigation/native';

type SocialSectionProps = {
  style?: StyleProp<ViewStyle>;
};
const SocialSection: React.FC<SocialSectionProps> = ({ style }) => {
  const { t } = useTranslation(undefined, { keyPrefix: 'common' });
  const setUser = useAuthStore(state => state.setUser);
  const setAuthenticated = useAuthStore(state => state.setAuthenticated);
  const navigation = useNavigation<NativeStackNavigationProp<AuthParamList>>();

  const handleGoogleSign = async () => {
    const { user, error } = await signInWithGoogle();
    if (error) return;
    setUser(user);

    const decision = await decideNextStep(user);
    console.debug(decision);
    switch (decision.step) {
      case 'COMPLETE_PROFILE':
        navigation.navigate('Storyboard', {
          transition: 'slide_from_right',
          name: user.displayName ?? undefined,
        }); // veya 'CreateProfile'
        return;
      case 'HOME':
        setAuthenticated(true);
        return;
      case 'ERROR':
      default:
        return;
    }
  };
  return (
    <View style={[styles.container, style]}>
      {Platform.OS === 'ios' && (
        <SocialButton
          icon={IMAGES.appleDark}
          onPress={() => {}}
          label={t('signInApple')}
        />
      )}
      <SocialButton
        icon={IMAGES.google}
        onPress={handleGoogleSign}
        label={t('signInGoogle')}
      />
    </View>
  );
};

export default React.memo(SocialSection);

const styles = StyleSheet.create({
  container: {
    gap: horizontalScale(27),
  },
});
