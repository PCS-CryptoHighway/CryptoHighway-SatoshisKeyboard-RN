import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../screens/OnboardingScreen';
import { AuthParamList } from './types';
import WelcomeScreen from '../screens/WelcomeScreen';
import SignInScreen from '../screens/SignInScreen';
import SignUpScreen from '../screens/SignUpScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import VerifyOtpScreen from '../screens/VerifyOtpScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import CreatePasswordScreen from '../screens/CreatePasswordScreen';
import StoryboardScreen from '../screens/StoryboardScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

const AuthStack = createNativeStackNavigator<AuthParamList>();

export default function AuthNavigator() {
  const [initialRoute, setInitialRoute] = useState<keyof AuthParamList | null>(
    null,
  );

  useEffect(() => {
    const checkOnboarding = async () => {
      try {
        const seen = await AsyncStorage.getItem('onboarding.seen');
        setInitialRoute(seen === '1' ? 'Welcome' : 'Onboarding');
      } catch (error) {
        setInitialRoute('Onboarding');
      }
    };
    checkOnboarding();
  }, []);

  if (initialRoute === null) {
    return null;
  }

  return (
    <AuthStack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={initialRoute}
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
        name="SignUp"
        component={SignUpScreen}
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
    </AuthStack.Navigator>
  );
}
