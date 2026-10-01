import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingScreen from '../screens/OnboardingScreen';
import { AuthParamList } from './types';
import WelcomeScreen from '../screens/WelcomeScreen';
import SignInScreen from '../screens/SignInScreen';
import ForgotPasswordNavigator from './ForgotPasswordNavigator';
import VerifyOtpScreen from '../screens/VerifyOtpScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import CreatePasswordScreen from '../screens/CreatePasswordScreen';
import StoryboardScreen from '../screens/StoryboardScreen';
import RegistrationNavigator from './RegistrationNavigator';
import { COLORS } from '../theme/colors';
import React, { useEffect, useState } from 'react';
import { SkEsik } from '../sk/uyanis/esik/SkEsik';
import { SkMisafir } from '../sk/uyanis/esik/SkMisafir';
import { YAYINDA } from '../sk/uyanis/cekirdek/kapi';
import { devProbeYukle, esikProbuAcik } from '../sk/uyanis/esik/probe';
const AuthStack = createNativeStackNavigator<AuthParamList>();

export default function AuthNavigator() {
  // A-8 · SK eşiği (h.53) uyanışla AYNI bayrağın arkasında (iOS `SKEsikKapisi`):
  // kapalıyken bugünkü CH eşiği AYNEN; dev probe yalnız `__DEV__`te.
  const [esik, setEsik] = useState(YAYINDA);
  useEffect(() => {
    devProbeYukle().then(() => setEsik(YAYINDA || esikProbuAcik()));
  }, []);
  return (
    <AuthStack.Navigator
      key={esik ? 'sk-esik' : 'ch-esik'}
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.black2 },
      }}
      initialRouteName={esik ? 'SkEsik' : 'Onboarding'}
    >
      <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
      <AuthStack.Screen name="SkEsik" component={SkEsik} />
      <AuthStack.Screen name="SkMisafir" component={SkMisafir} options={{ animation: 'slide_from_right' }} />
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
        name="ForgotPasswordFlow"
        component={ForgotPasswordNavigator}
        options={{ animation: 'slide_from_right' }}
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
