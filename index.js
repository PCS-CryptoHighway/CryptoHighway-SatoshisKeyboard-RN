/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import {
  setBackgroundMessageHandler,
  getMessaging,
} from '@react-native-firebase/messaging';

setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
  console.log('FCM Message handled in the background!', remoteMessage);
});

AppRegistry.registerComponent(appName, () => App);
