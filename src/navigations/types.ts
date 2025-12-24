import { NETLIFY } from './../../node_modules/ci-info/index.d';
import { InventoryBody } from './../components/Sheet/InventoryBody';
import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthParamList> | undefined;
  Main: NavigatorScreenParams<MainStackParamList>;
  UpdateRequired: undefined;
};

export type MainStackParamList = {
  SilkroadTab: NavigatorScreenParams<SilkroadTabParamList>;
  CryptoHighwayTab: NavigatorScreenParams<CryptoHighwayTabParamList>;
  LockScreen: { title?: string; subtitle?: string };
  // LinkSolanaWallet:
  //   | { redirectTo?: 'CryptoHighwayTab' | 'SilkroadTab' }
  //   | undefined;
  MineRift: undefined;
  MergeFall: undefined;
};

export type SilkroadTabParamList = {
  Game: NavigatorScreenParams<GameStackParamList>;
  Silkroad: undefined;
  Signal: undefined;
  Leaderboard: undefined;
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

export type GameStackParamList = {
  MineRift: undefined;
  PVPArena: undefined;
  MergeFall: undefined;
  Market: undefined;
  LFA: undefined;
  Test: undefined;
};

export type CryptoHighwayTabParamList = {
  Signal: undefined;
  CryptoHighway: undefined;
  CryptoMarket: undefined;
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
