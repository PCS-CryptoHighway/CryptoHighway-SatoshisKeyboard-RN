import { useCallback } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useUnityScene } from '../../hooks/useUnityScene';
import { ekranStili } from '../../sk/ekran/tema';
import { K } from '../../sk/ekran/klasik';

const MineRiftScreen = () => {
  const styles = useStyles();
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

const useStyles = ekranStili(r => ({
  container: {
    flex: 1,
    backgroundColor: r('zemin', K.dark),
  },
}));

export default MineRiftScreen;
