import 'react-native-url-polyfill/auto';
import React from 'react';
import AppNavigator from './src/navigations/AppNavigator';
import { initializeI18Next } from './src/localization/i18n';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuth } from './src/hook/useAuth';
import SplashScreen from './src/screens/SplashScreen';
import { useAppStore } from './src/store/appStore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GOOGLE_WEB_CLIENT_ID } from '@env';
import { SheetHost } from './src/components/Sheet';

if (!__DEV__) {
  console.log = () => {};
  console.debug = () => {};
  console.warn = () => {};
  console.error = () => {};
  console.info = () => {};
}

function App() {
  const isReady = useAppStore(state => state.isReady);
  const setReady = useAppStore(state => state.setReady);
  const splashFinished = useAppStore(state => state.splashFinished);
  const { loading } = useAuth();

  React.useEffect(() => {
    initializeI18Next().then(() => setReady(true));
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
  }, []);

  const showSplash = !(isReady && !loading) || !splashFinished;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppNavigator />
      {showSplash && <SplashScreen /* absoluteFillObject ile tam ekran */ />}
    </GestureHandlerRootView>
  );
}

export default App;
