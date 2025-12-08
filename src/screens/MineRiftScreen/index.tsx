import { Text, View } from 'react-native';
// import UnityView from '@azesmway/react-native-unity';
import { useRef, useCallback } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useFocusEffect } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';

interface IMessage {
  gameObject: string;
  methodName: string;
  message: string;
}

const REFRESH_INTERVAL = 15 * 60 * 1000;

const MineRiftScreen = () => {
  // const unityRef = useRef<UnityView>(null);
  // const user = useAuthStore(s => s.user);
  // const queryClient = useQueryClient();
  // const sendTokenToUnity = useCallback(async () => {
  //   if (!unityRef.current || !user) return;
  //   try {
  //     const idToken = await user.getIdToken();

  //     console.log('[UnityBridge] Sending fresh token to Unity...');

  //     unityRef.current.postMessage(
  //       'Rift',
  //       'RiftLoadData',
  //       JSON.stringify({ idToken, userId: user.uid }),
  //     );
  //   } catch (e) {
  //     console.warn('[UnityBridge] token/post error', e);
  //   }
  // }, [user]);

  // useFocusEffect(
  //   useCallback(() => {
  //     console.log('Unity Screen Focused');
  //     sendTokenToUnity();
  //     const intervalId = setInterval(() => {
  //       sendTokenToUnity();
  //     }, REFRESH_INTERVAL);
  //     return () => {
  //       console.log('Unity Screen Unfocused - Clearing Interval');
  //       clearInterval(intervalId);
  //       unityRef.current?.unloadUnity?.();
  //       // Wallet'ı güncel tutmak için sayfadan çıkınca invalidate et
  //       if (user?.uid) {
  //         queryClient.invalidateQueries({ queryKey: ['wallet', user.uid] });
  //       }
  //     };
  //   }, [sendTokenToUnity, queryClient, user?.uid]),
  // );

  return (
    <View style={{ flex: 1 }}>
      {/* <UnityView
        ref={unityRef}
        style={{ flex: 1 }}
        onUnityMessage={result => {
          console.log('onUnityMessage', result.nativeEvent.message);
        }}
      /> */}
    </View>
  );
};

export default MineRiftScreen;
