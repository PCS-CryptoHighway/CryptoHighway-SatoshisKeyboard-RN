import React, { useRef, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import UnityView, { UnityViewRef } from '../../components/UnityView';
import { useFocusEffect } from '@react-navigation/native';

const MergeFallScreen = () => {
  const unityRef = useRef<UnityViewRef>(null);

  // Focus olduğunda oyunu devam ettir, blur olduğunda duraklat
  useFocusEffect(
    React.useCallback(() => {
      unityRef.current?.resume();
      
      return () => {
        unityRef.current?.pause();
      };
    }, [])
  );

  const handleUnityMessage = (message: string) => {
    console.log('Message from Unity (MergeFall):', message);
    
    // Örnek: Oyun bitti mesajı gelirse bir şeyler yapabiliriz
    if (message === 'GAME_OVER') {
      // Handle game over
    }
  };

  return (
    <View style={styles.container}>
      <UnityView
        ref={unityRef}
        style={styles.unityView}
        onUnityMessage={handleUnityMessage}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  unityView: {
    flex: 1,
  },
});

export default MergeFallScreen;
