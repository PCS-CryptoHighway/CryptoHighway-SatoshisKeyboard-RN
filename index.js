/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import { hatirlaticiArkaPlan } from './src/sk/ekranlar/gunlukDonus/hatirlatici';
import {
  setBackgroundMessageHandler,
  getMessaging,
} from '@react-native-firebase/messaging';

setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
  console.log('FCM Message handled in the background!', remoteMessage);
});

// Blok 121 — Daily Return yerel hatırlatıcısının arka plan olayları (kütüphane işleyici ister).
hatirlaticiArkaPlan();

AppRegistry.registerComponent(appName, () => App);
