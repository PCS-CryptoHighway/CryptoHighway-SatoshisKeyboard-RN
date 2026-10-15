import 'react-native-url-polyfill/auto';
import React, { useEffect } from 'react';
import AppNavigator from './src/navigations/AppNavigator';
import { initializeI18Next } from './src/localization/i18n';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuth } from './src/hook/useAuth';
import SplashScreen from './src/screens/SplashScreen';
import { useAppStore } from './src/store/appStore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GOOGLE_WEB_CLIENT_ID } from '@env';
import { sendConsoleErrorLog } from './src/services/log/log.service';
import { StatusBar } from 'react-native';
import { preWarmUnity } from './src/services/unity/unityBridge';
import { useOdemeKurtarma } from './src/hook/iap/useOdemeKurtarma';
import { acilisKaydi } from './src/sk/uyanis/servis/kayit';

const installConsoleErrorForwarder = () => {
  const originalConsoleError = console.error;
  console.error = (...args: any[]) => {
    originalConsoleError(...args);
    sendConsoleErrorLog(...args);
  };
};

if (!__DEV__) {
  // console.log = () => {};
  // console.debug = () => {};
  // console.warn = () => {};
  // console.info = () => {};
  installConsoleErrorForwarder();
} else {
  // installConsoleErrorForwarder();
}

function App() {
  const isReady = useAppStore(state => state.isReady);
  const setReady = useAppStore(state => state.setReady);
  const splashFinished = useAppStore(state => state.splashFinished);
  const { loading } = useAuth();
  // PLAY-PARA: açılışta yarım kalan Play alımı teslim edilir + tek alım dinleyicisi.
  useOdemeKurtarma();

  React.useEffect(() => {
    initializeI18Next().then(() => setReady(true));
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
  }, [setReady]);

  // Uyanış kaydı (Blok 246): auth hazır olunca kapının hesap kaydı + kaybolan
  // bitişin garantisi (oturum ∧ cihaz bitti ∧ sunucu bitmedi → tek complete).
  useEffect(() => {
    if (!loading) acilisKaydi();
  }, [loading]);

  // Pre-warm Unity player after splash so first game open is instant
  useEffect(() => {
    if (splashFinished) {
      const timer = setTimeout(preWarmUnity, 300);
      return () => clearTimeout(timer);
    }
  }, [splashFinished]);

  const showSplash = !(isReady && !loading) || !splashFinished;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />
      <AppNavigator />
      {showSplash && <SplashScreen /* absoluteFillObject ile tam ekran */ />}
    </GestureHandlerRootView>
  );
}

export default App;
