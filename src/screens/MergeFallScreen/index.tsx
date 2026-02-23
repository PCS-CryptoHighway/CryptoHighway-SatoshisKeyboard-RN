import { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useModuleStore } from '../../store/moduleStore';
import { useUnityScene } from '../../hooks/useUnityScene';

const MergeFallScreen = () => {
  const setSelectedModule = useModuleStore(s => s.setSelectedModule);

  const handleGameUnload = useCallback(() => {
    // activeScene and messageHandler are already cleared in useUnityScene
    // before this callback fires — safe to switch module immediately.
    setSelectedModule('Terminal');
  }, [setSelectedModule]);

  useUnityScene({
    sceneName: 'MergeFall',
    onGameUnload: handleGameUnload,
  });

  // No visual content — UnityGameLayer handles rendering.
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
