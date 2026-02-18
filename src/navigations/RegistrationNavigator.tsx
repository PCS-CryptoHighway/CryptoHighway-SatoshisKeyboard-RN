import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RegistrationParamList } from './types';
import RegEmailScreen from '../screens/Registration/RegEmail';
import RegOtpScreen from '../screens/Registration/RegOtp';
import RegNameScreen from '../screens/Registration/RegName';
import RegUsernameScreen from '../screens/Registration/RegUsername';
import RegPasswordScreen from '../screens/Registration/RegPassword';
import RegAvatarScreen from '../screens/Registration/RegAvatar';
import RegFinalScreen from '../screens/Registration/RegFinal';
import { COLORS } from '../theme/colors';

const RegStack = createNativeStackNavigator<RegistrationParamList>();

export default function RegistrationNavigator() {
  return (
    <RegStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: COLORS.black2 },
      }}
      initialRouteName="RegEmail"
    >
      <RegStack.Screen name="RegEmail" component={RegEmailScreen} />
      <RegStack.Screen name="RegOtp" component={RegOtpScreen} />
      <RegStack.Screen name="RegName" component={RegNameScreen} />
      <RegStack.Screen name="RegUsername" component={RegUsernameScreen} />
      <RegStack.Screen name="RegPassword" component={RegPasswordScreen} />
      <RegStack.Screen name="RegAvatar" component={RegAvatarScreen} />
      <RegStack.Screen name="RegFinal" component={RegFinalScreen} />
    </RegStack.Navigator>
  );
}
