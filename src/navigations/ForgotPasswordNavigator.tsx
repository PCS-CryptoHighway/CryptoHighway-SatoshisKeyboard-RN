import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ForgotPasswordParamList } from './types';
import FPEmailScreen from '../screens/ForgotPassword/FPEmail';
import FPOtpScreen from '../screens/ForgotPassword/FPOtp';
import FPPasswordScreen from '../screens/ForgotPassword/FPPassword';
import FPResultScreen from '../screens/ForgotPassword/FPResult';
import { COLORS } from '../theme/colors';

const FPStack = createNativeStackNavigator<ForgotPasswordParamList>();

export default function ForgotPasswordNavigator() {
  return (
    <FPStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: COLORS.black2 },
      }}
      initialRouteName="FPEmail"
    >
      <FPStack.Screen name="FPEmail" component={FPEmailScreen} />
      <FPStack.Screen name="FPOtp" component={FPOtpScreen} />
      <FPStack.Screen name="FPPassword" component={FPPasswordScreen} />
      <FPStack.Screen name="FPResult" component={FPResultScreen} />
    </FPStack.Navigator>
  );
}
