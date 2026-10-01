import { useCallback } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUnityScene } from '../../hooks/useUnityScene';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

const MergeFallScreen = () => {
  const styles = useStyles();
  const navigation = useNavigation();

  const handleGameUnload = useCallback(() => {
    // activeScene and messageHandler are already cleared in useUnityScene
    // before this callback fires — safe to go back immediately.
    navigation.goBack();
  }, [navigation]);

  useUnityScene({
    sceneName: 'MergeFall',
    onGameUnload: handleGameUnload,
  });

  // No visual content — UnityGameLayer (rendered in MainNavigator) handles rendering.
  // This component only manages the scene lifecycle via the hook.
  return <View style={styles.container} />;
};

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    backgroundColor: r('zemin', K.dark),
  },
}));

export default MergeFallScreen;
