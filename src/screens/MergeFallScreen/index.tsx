import { View, StyleSheet } from 'react-native';
import UnityView, { UnityViewRef } from '../../components/UnityView';
import { useRef, useCallback, useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useModuleStore } from '../../store/moduleStore';
import { useAppStore } from '../../store/appStore';

const REFRESH_INTERVAL = 15 * 60 * 1000;

const MergeFallScreen = () => {
  const unityRef = useRef<UnityViewRef>(null);
  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();
  const isFocused = useIsFocused();
  const setSelectedModule = useModuleStore(s => s.setSelectedModule);
  // Splash durumunu dinle
  const splashFinished = useAppStore(s => s.splashFinished);
  
  // Unity'nin render edilip edilemeyeceğini kontrol eden state
  const [canRenderUnity, setCanRenderUnity] = useState(false);

  // Splash bitince Unity'yi render etmeye izin ver
  useEffect(() => {
    if (splashFinished) {
      const timer = setTimeout(() => {
        setCanRenderUnity(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [splashFinished]);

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

  const shouldRenderUnity = canRenderUnity && isFocused;

  useFocusEffect(
    useCallback(() => {
      if (!shouldRenderUnity) return;

      console.log('Unity Screen Focused');
      unityRef.current?.resume();

      const bootstrapTimer = setTimeout(() => {
        unityRef.current?.postMessage('MergeFall', 'OnMessageFromReact', 'RESTART_GAME');
        sendTokenToUnity();
      }, 500); // Overlay kalktığı için süreyi kısalttık veya olduğu gibi bırakabiliriz, ama kullanıcı görmeyecek zaten

      const intervalId = setInterval(() => {
        sendTokenToUnity();
      }, REFRESH_INTERVAL);

      return () => {
        console.log('Unity Screen Unfocused - Clearing Interval');
        clearTimeout(bootstrapTimer);
        clearInterval(intervalId);
        unityRef.current?.pause();

        if (user?.uid) {
          queryClient.invalidateQueries({ queryKey: ['wallet', user.uid] });
        }
      };
    }, [sendTokenToUnity, queryClient, user?.uid, shouldRenderUnity]),
  );

  const handleUnityMessage = (message: string) => {
    console.log('[Bridge] Message received:', message);

    if (message === 'GAME_UNLOAD') {
      // Pause first to stop rendering before detaching SurfaceView.
      unityRef.current?.pause();
      setTimeout(() => {
        setSelectedModule('Terminal');
      }, 32);
    }
  };

  return (
    <View style={styles.container}>
      {shouldRenderUnity ? (
        <UnityView
          ref={unityRef}
          style={styles.unityView}
          onUnityMessage={handleUnityMessage}
        />
      ) : (
        <View style={styles.container} />
      )}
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
