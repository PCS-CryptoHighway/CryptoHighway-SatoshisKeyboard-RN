import { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUnityScene } from '../../hooks/useUnityScene';

const MergeFallScreen = () => {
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});

export default MergeFallScreen;
