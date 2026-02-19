import { View, StyleSheet, ActivityIndicator } from 'react-native';
import UnityView, { UnityViewRef } from '../../components/UnityView';
import { useRef, useCallback, useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { useModuleStore } from '../../store/moduleStore';
import { useAppStore } from '../../store/appStore';

const REFRESH_INTERVAL = 15 * 60 * 1000;

const MergeFallScreen = () => {
  const unityRef = useRef<UnityViewRef>(null);
  const user = useAuthStore(s => s.user);
  const queryClient = useQueryClient();
  const navigation = useNavigation();
  const setSelectedModule = useModuleStore(s => s.setSelectedModule);
  // Splash durumunu dinle
  const splashFinished = useAppStore(s => s.splashFinished);
  
  const [isUnityReady, setIsUnityReady] = useState(false);
  // Unity'nin render edilip edilemeyeceğini kontrol eden state
  const [canRenderUnity, setCanRenderUnity] = useState(false);

  // Splash bitince Unity'yi render etmeye izin ver
  useEffect(() => {
    if (splashFinished) {
      // Splash bittikten sonra hemen Unity'yi yükleme, 500ms bekle 
      // ki splash kapanış animasyonu ile Unity açılışı çakışmasın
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

  useFocusEffect(
    useCallback(() => {
      // Eğer Unity render edilmediyse (splash bitmediyse) işlem yapma
      if (!canRenderUnity) return;

      console.log('Unity Screen Focused');
      setIsUnityReady(false); // Reset ready state on focus to show loader
      
      // Resume Unity
      unityRef.current?.resume();
      
      // Token gönder (Unity hazır olunca alacak)
      // Kısa bir gecikme Unity'nin sahneyi yüklemesine yardımcı olabilir
      setTimeout(() => {
          // Önce oyunu resetle
          unityRef.current?.postMessage('MergeFall', 'OnMessageFromReact', 'RESTART_GAME');
          
          // Sonra datayı yükle
          sendTokenToUnity();

          // Loader'ı kaldır
          setIsUnityReady(true);
      }, 1500); // 1.5 sn loader gösterelim ki titreme gitsin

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
    }, [sendTokenToUnity, queryClient, user?.uid, canRenderUnity]),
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
      {canRenderUnity ? (
        <>
      <UnityView
        ref={unityRef}
        style={styles.unityView}
        onUnityMessage={handleUnityMessage}
      />
      {!isUnityReady && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
          )}
        </>
      ) : (
        // Unity yüklenene kadar boş siyah ekran (zaten üstte Splash Video var)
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
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000', // Siyah ekran titremeyi gizler
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
});

export default MergeFallScreen;
