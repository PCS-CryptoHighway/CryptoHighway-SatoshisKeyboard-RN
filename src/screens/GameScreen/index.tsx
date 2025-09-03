import { View } from 'react-native';
import { useEffect, useRef } from 'react';
// import UnityView from '@azesmway/react-native-unity';
import { RootStackParamList } from '../../navigations/types';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type GameScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Main'
>;

const GameScreen = () => {
  // const navigation = useNavigation<GameScreenNavigationProp>();
  // const unityRef = useRef<UnityView>(null);
  // const messageToUnity = 'idToken';

  // const message = {
  //   gameObject: 'LogicManager',
  //   method: 'SetBestScore',
  //   message: messageToUnity,
  // };

  // useEffect(() => {
  //   if (messageToUnity) {
  //     unityRef.current?.postMessage(
  //       message.gameObject,
  //       message.method,
  //       message.message,
  //     );
  //   }
  // }, [messageToUnity]);

  // const handleUnityMessage = (json: string) => {
  //   const score = JSON.parse(json);
  //   if (score) {
  //     // unityRef.current?.unloadUnity();
  //     console.log(score);
  //     navigation.navigate('Main', {
  //       screen: 'SilkroadTab',
  //       params: {
  //         screen: 'Silkroad',
  //       },
  //     });
  //     unityRef.current?.unloadUnity();
  //   }
  // };

  return (
    <View style={{ flex: 1 }}>
      {/* <UnityView
        ref={unityRef}
        style={{ flex: 1 }}
        onUnityMessage={e => handleUnityMessage(e.nativeEvent.message)} // and this line
      /> */}
    </View>
  );
};

export default GameScreen;
