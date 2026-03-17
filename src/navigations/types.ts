import { NavigatorScreenParams } from '@react-navigation/native';
import {
  IMarketTrade,
  ITradePair,
} from '../services/marketplace/marketplace.types';
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthParamList> | undefined;
  Main: NavigatorScreenParams<MainStackParamList>;
  Admin: NavigatorScreenParams<AdminStackParamList>;
  UpdateRequired: undefined;
  TermsOfUse: undefined;
  PrivacyPolicy: undefined;
};

export type AdminStackParamList = {
  AdminDashboard: undefined;
  CreateSignal: undefined;
  GameList: undefined;
  GameForm: undefined;
  ItemList: undefined;
  ItemForm: undefined;
  UserList: undefined;
  UserDetail: { userId: string };
  NotificationTemplateList: undefined;
  NotificationTemplateForm: undefined;
};

export type MainStackParamList = {
  TerminalTab: NavigatorScreenParams<TerminalTabParamList>;
  LockScreen: { title?: string; subtitle?: string };
  MineRift: undefined;
  LimitOrderScreen: undefined;
  LastTransactionScreen: undefined;
  SwapDetailScreen: { trade: IMarketTrade };
  PnlAnalysis: undefined;
  Leaderboard: undefined;
  MergeFall: undefined;
  TradePairDetailScreen: { pair: ITradePair };
  CreateOrderScreen: { symbol: string; initialSide: 'LONG' | 'SHORT' };
};

export type TerminalTabParamList = {
  Activity: undefined;
  ModuleMain: undefined;
  ModulePro: undefined;
  LFA: undefined;
  Profile: NavigatorScreenParams<ProfileStackParamList>;
};

export type ProfileStackParamList = {
  ProfileScreen: undefined;
  AccountInfo: undefined;
  Wallet: undefined;
  Settings: undefined;
  LanguageSelect: undefined;
  SalesHistory: undefined;
  Inventory: undefined;
  Friends: undefined;
  Notifications: undefined;
  Refinement: undefined;
};

export type RegistrationParamList = {
  RegEmail: undefined;
  RegOtp: undefined;
  RegName: undefined;
  RegUsername: undefined;
  RegPassword: undefined;
  RegAvatar: undefined;
  RegFinal: undefined;
};

export type ForgotPasswordParamList = {
  FPEmail: undefined;
  FPOtp: undefined;
  FPPassword: undefined;
  FPResult: { success: boolean };
};

export type AuthParamList = {
  Onboarding: undefined;
  Welcome: { transition?: 'slide_from_right' | 'slide_from_left' };
  SignIn: { transition?: 'slide_from_right' | 'slide_from_left' };
  VerifyOtp: {
    transition?: 'slide_from_right';
    identifier: string;
    type: 'signup' | 'reset-password';
    name?: string;
  };
  ForgotPasswordFlow: NavigatorScreenParams<ForgotPasswordParamList>;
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
  Registration: NavigatorScreenParams<RegistrationParamList>;
};

// Combine all param lists into one for easier usage.
// Note: We use strict types where possible, but intersection (&) or union (|)
// of these large types can sometimes cause TS performance issues or conflicts if keys overlap.
// A widespread practice for a "god navigator" helper is to merge them carefully.
// However, the cleanest way to support "navigate('Screen')" for deeply nested screens
// is often to utilize the fact that React Navigation handles nested screens via string names
// if they are unique.

export interface AppStackParamList
  extends RootStackParamList,
    MainStackParamList,
    TerminalTabParamList,
    ProfileStackParamList,
    AuthParamList,
    RegistrationParamList,
    ForgotPasswordParamList {}
