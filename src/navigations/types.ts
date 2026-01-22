import { NavigatorScreenParams } from '@react-navigation/native';
import { AdminStackParamList } from './AdminNavigator';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthParamList> | undefined;
  Main: NavigatorScreenParams<MainStackParamList>;
  Admin: NavigatorScreenParams<AdminStackParamList>;
  UpdateRequired: undefined;
};

export type MainStackParamList = {
  TerminalTab: NavigatorScreenParams<TerminalTabParamList>;
  LockScreen: { title?: string; subtitle?: string };
  MineRift: undefined;
};

export type TerminalTabParamList = {
  Activity: undefined;
  ModuleMain: undefined;
  ModulePro: undefined;
  Leaderboard: undefined;
  OldTerminal: undefined;
  Profile: NavigatorScreenParams<ProfileStackParamList>;
};

export type ProfileStackParamList = {
  Profile: undefined;
  AccountInfo: undefined;
  Wallet: undefined;
  Settings: undefined;
  SalesHistory: undefined;
  Inventory: undefined;
  Friends: undefined;
  Notifications: undefined;
};

export type AuthParamList = {
  Onboarding: undefined;
  Welcome: { transition?: 'slide_from_right' | 'slide_from_left' };
  SignIn: { transition?: 'slide_from_right' | 'slide_from_left' };
  SignUp: { transition?: 'slide_from_right' };
  VerifyOtp: {
    transition?: 'slide_from_right';
    identifier: string;
    type: 'signup' | 'reset-password';
    name?: string;
  };
  ForgotPassword: { transition?: 'slide_from_right' };
  ResetPassword: {
    transition?: 'slide_from_right';
    identifier: string;
    resetToken?: string;
  };
  Storyboard: { transition?: 'slide_from_right'; name?: string };
  CreatePassword: {
    transition?: 'slide_from_right';
    identifier: string;
    name?: string;
  };
};
