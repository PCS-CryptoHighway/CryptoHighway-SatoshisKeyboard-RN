import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthParamList> | undefined;
  Main: NavigatorScreenParams<MainStackParamList>;
};

export type MainStackParamList = {
  SilkroadTab: NavigatorScreenParams<SilkroadTabParamList>;
  CryptoHighwayTab: NavigatorScreenParams<CryptoHighwayTabParamList>;
};

export type SilkroadTabParamList = {
  Game: NavigatorScreenParams<GameStackParamList>;
  Silkroad: undefined;
  Market: undefined;
};

export type GameStackParamList = {
  MineRift: undefined;
  PVPArena: undefined;
  MergeFall: undefined;
};

export type CryptoHighwayTabParamList = {
  Signal: undefined;
  CryptoHighway: undefined;
  CryptoMarket: undefined;
};

export type AuthParamList = {
  Onboarding: undefined;
  Welcome: { transition?: 'slide_from_right' | 'slide_from_left' } | undefined;
  SignIn: { transition?: 'slide_from_right' | 'slide_from_left' } | undefined;
  SignUp: { transition?: 'slide_from_right' } | undefined;
  VerifyOtp: {
    transition?: 'slide_from_right';
    identifier: string;
    type: string;
    channel: string;
  };
  ForgotPassword: { transition?: 'slide_from_right' } | undefined;
  ResetPassword:
    | { transition?: 'slide_from_right'; identifier: string }
    | undefined;
  Avatar: { transition?: 'slide_from_right' } | undefined;
  Storyboard: { transition?: 'slide_from_right' } | undefined;
  CreatePassword: { transition?: 'slide_from_right' } | undefined;
};
