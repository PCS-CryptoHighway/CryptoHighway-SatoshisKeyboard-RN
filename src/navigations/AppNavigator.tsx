import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './RootNavigator';
import AppProvider from '../providers/AppProvider';
import { SheetHost } from '../components/Sheet';
import { WebSocketProvider } from '../providers/WebSocketProvider/WebSocketProvider';
import { useSocketToken } from '../hook/useSocketToken';

export default function AppNavigator() {
  const { token } = useSocketToken();
  return (
    <AppProvider>
      <WebSocketProvider token={token}>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
        <SheetHost />
      </WebSocketProvider>
    </AppProvider>
  );
}
