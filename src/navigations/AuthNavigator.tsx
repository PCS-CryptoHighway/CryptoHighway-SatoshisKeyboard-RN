import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../screens/OnboardingScreen';
import { AuthParamList } from './types';
import WelcomeScreen from '../screens/WelcomeScreen';
import SignInScreen from '../screens/SignInScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import VerifyOtpScreen from '../screens/VerifyOtpScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import CreatePasswordScreen from '../screens/CreatePasswordScreen';
import StoryboardScreen from '../screens/StoryboardScreen';
import RegistrationNavigator from './RegistrationNavigator';
import { COLORS } from '../theme/colors';
const AuthStack = createNativeStackNavigator<AuthParamList>();

export default function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.black2 } }}
      initialRouteName="Onboarding"
    >
      <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
      <AuthStack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={({ route }) => ({
          animation: route.params?.transition ?? 'default',
        })}
      />
      <AuthStack.Screen
        name="SignIn"
        component={SignInScreen}
        options={({ route }) => ({
          animation: route.params?.transition ?? 'default',
        })}
      />
      <AuthStack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={({ route }) => ({
          animation: route.params?.transition ?? 'default',
        })}
      />
      <AuthStack.Screen
        name="VerifyOtp"
        component={VerifyOtpScreen}
        options={({ route }) => ({
          animation: route.params?.transition ?? 'default',
        })}
      />
      <AuthStack.Screen
        name="ResetPassword"
        component={ResetPasswordScreen}
        options={({ route }) => ({
          animation: route.params?.transition ?? 'default',
        })}
      />
      <AuthStack.Screen
        name="CreatePassword"
        component={CreatePasswordScreen}
        options={({ route }) => ({
          animation: route.params?.transition ?? 'default',
        })}
      />
      <AuthStack.Screen
        name="Storyboard"
        component={StoryboardScreen}
        options={({ route }) => ({
          animation: route.params?.transition ?? 'default',
        })}
      />
      <AuthStack.Screen
        name="Registration"
        component={RegistrationNavigator}
        options={{ animation: 'slide_from_right' }}
      />
    </AuthStack.Navigator>
  );
}
