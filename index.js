/**
 * @format
 */

import { AppRegistry } from 'react-native';
// A-5 spike: the app boots straight into the probe screen (branch sk-spike only, never merged).
import SpikeApp from './spike/SpikeApp';
import { name as appName } from './app.json';
import {
  setBackgroundMessageHandler,
  getMessaging,
} from '@react-native-firebase/messaging';

setBackgroundMessageHandler(getMessaging(), async remoteMessage => {
  console.log('FCM Message handled in the background!', remoteMessage);
});

AppRegistry.registerComponent(appName, () => SpikeApp);
