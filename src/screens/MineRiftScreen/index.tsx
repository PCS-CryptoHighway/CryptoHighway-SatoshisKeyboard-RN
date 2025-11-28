import { Text, View } from 'react-native';
// import UnityView from '@azesmway/react-native-unity';
import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '../../store/authStore';
import { getIdToken } from '@react-native-firebase/auth';
import { useFocusEffect } from '@react-navigation/native';

interface IMessage {
  gameObject: string;
  methodName: string;
  message: string;
}

const MineRiftScreen = () => {
  // const unityRef = useRef<UnityView>(null);
  // const user = useAuthStore(s => s.user);

  // useFocusEffect(
  //   useCallback(() => {
  //     console.log('sendUnityData');
  //     const sendUnityData = async () => {
  //       if (!unityRef.current || !user) return;
  //       try {
  //         const idToken = await getIdToken(user);

  //         unityRef.current.postMessage(
  //           'Rift',
  //           'RiftLoadData',
  //           JSON.stringify({ idToken, userId: user.uid }),
  //         );
  //       } catch (e) {
  //         console.warn('[UnityBridge] token/post error', e);
  //       }
  //     };
  //     sendUnityData();
  //     return () => {
  //       console.log('unloadUnity');
  //       unityRef.current?.unloadUnity?.();
  //     };
  //   }, [user]),
  // );

  return (
    <View style={{ flex: 1 }}>
      {/*
      <UnityView
        ref={unityRef}
        style={{ flex: 1 }}
        onUnityMessage={result => {
          console.log('onUnityMessage', result.nativeEvent.message);
        }}
      />
      */}
    </View>
  );
};

export default MineRiftScreen;
