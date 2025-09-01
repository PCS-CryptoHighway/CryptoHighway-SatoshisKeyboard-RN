import React from 'react';
import AppNavigator from './src/navigations/AppNavigator';
import { initializeI18Next } from './src/localization/i18n';
import { ActivityIndicator } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useAuth } from './src/hook/useAuth';

if (!__DEV__) {
  console.log = () => {};
  console.debug = () => {};
  console.warn = () => {};
  console.error = () => {};
  console.info = () => {};
}

function App() {
  const [ready, setReady] = React.useState(false);
  const { loading } = useAuth();

  React.useEffect(() => {
    initializeI18Next().then(() => setReady(true));
  }, []);

  if (!ready || loading) return <ActivityIndicator />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppNavigator />
    </GestureHandlerRootView>
  );
}

export default App;
