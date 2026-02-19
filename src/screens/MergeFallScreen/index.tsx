import { View, StyleSheet } from 'react-native';
import UnityView, { UnityViewRef } from '../../components/UnityView';
import { useRef, useCallback } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useModuleStore } from '../../store/moduleStore';

const REFRESH_INTERVAL = 15 * 60 * 1000;

const MergeFallScreen = () => {
  const unityRef = useRef<UnityViewRef>(null);
  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();
  const navigation = useNavigation();
  const setSelectedModule = useModuleStore(s => s.setSelectedModule);

  const sendTokenToUnity = useCallback(async () => {
    if (!unityRef.current || !user) return;
    try {
      const idToken = await user.getIdToken();

      console.log('[UnityBridge] Sending fresh token to Unity...');

      // GameObject: MergeFall
      // Method: MergeFallLoadData
      // Msg: JSON { idToken, userId }
      unityRef.current.postMessage(
        'MergeFall',
        'MergeFallLoadData',
        JSON.stringify({ idToken, userId: user.uid }),
      );
    } catch (e) {
      console.warn('[UnityBridge] token/post error', e);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      console.log('Unity Screen Focused');
      
      // Resume Unity
      unityRef.current?.resume();
      
      // Token gönder (Unity hazır olunca alacak)
      // Kısa bir gecikme Unity'nin sahneyi yüklemesine yardımcı olabilir
      setTimeout(() => {
          sendTokenToUnity();
      }, 1000);

      const intervalId = setInterval(() => {
        sendTokenToUnity();
      }, REFRESH_INTERVAL);

      return () => {
        console.log('Unity Screen Unfocused - Clearing Interval');
        clearInterval(intervalId);
        
        // Pause Unity
        unityRef.current?.pause();
        
        // Wallet'ı güncel tutmak için sayfadan çıkınca invalidate et
        if (user?.uid) {
          queryClient.invalidateQueries({ queryKey: ['wallet', user.uid] });
        }
      };
    }, [sendTokenToUnity, queryClient, user?.uid]),
  );

  const handleUnityMessage = (message: string) => {
    console.log('[Bridge] Message received:', message);

    if (message === 'GAME_UNLOAD') {
       // Oyun bitti, Terminal'e dön
       setSelectedModule('Terminal');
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
