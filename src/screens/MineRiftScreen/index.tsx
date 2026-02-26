import { useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUnityScene } from '../../hooks/useUnityScene';

const MineRiftScreen = () => {
  const navigation = useNavigation();

  const handleGameUnload = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  useUnityScene({
    sceneName: 'MineRift',
    onGameUnload: handleGameUnload,
  });

  // No visual content — UnityGameLayer (rendered in MainNavigator) handles rendering.
  return <View style={styles.container} />;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
});

export default MineRiftScreen;
