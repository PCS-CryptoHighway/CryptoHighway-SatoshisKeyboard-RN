import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './RootNavigator';
import AppProvider from '../providers/AppProvider';

export default function AppNavigator() {
  return (
    <AppProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </AppProvider>
  );
}
