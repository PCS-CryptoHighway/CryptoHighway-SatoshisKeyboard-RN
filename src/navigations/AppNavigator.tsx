import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './RootNavigator';
import AppProvider from '../providers/AppProvider';
import { SheetHost } from '../components/Sheet';

export default function AppNavigator() {
  return (
    <AppProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
      <SheetHost />
    </AppProvider>
  );
}
