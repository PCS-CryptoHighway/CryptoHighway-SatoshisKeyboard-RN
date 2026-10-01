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

export type SignalManagementStackParamList = {
  SignalManagementHome: undefined;
  CreateSignal: undefined;
  UpdateSignal: undefined;
  SignalHistory: undefined;
};

export type CaravanManagementStackParamList = {
  CaravanManagementHome: undefined;
  StoreProductsList: undefined;
  StoreProductForm:
    | { mode: 'create' }
    | { mode: 'edit'; storeProductId: string };
  TopUpsList: undefined;
  TopUpForm:
    | { mode: 'create' }
    | { mode: 'edit'; topUpId: string };
  CaravanItemsList: undefined;
  CaravanItemForm:
    | { mode: 'create' }
    | { mode: 'edit'; caravanItemId: string };
};

export type GameManagementStackParamList = {
  GameManagementHome: undefined;
  GameList: undefined;
  GameForm: { mode: 'create' } | { mode: 'edit'; gameId: string };
};

export type ItemManagementStackParamList = {
  ItemManagementHome: undefined;
  ItemList: undefined;
  ItemForm:
    | { mode: 'create' }
    | {
        mode: 'edit';
        itemId: string;
        initialItem?: {
          id: string;
          name: string;
          description: string;
          status: string;
          imageUrl: string;
          itemCode: string;
          gameId?: string | null;
          categoryId?: string | null;
          metadata?: unknown;
          consumable?: boolean;
          createdAt?: string;
          updatedAt?: string;
        };
      };
  CategoryList: undefined;
  CategoryForm: { mode: 'create' } | { mode: 'edit'; categoryId: string };
};

export type SubscriptionManagementStackParamList = {
  SubscriptionManagementHome: undefined;
  SubscriptionPlansList: undefined;
  SubscriptionPlanForm:
    | { mode: 'create' }
    | { mode: 'edit'; subscriptionPlanId: string };
  UserSubscriptionsList: undefined;
  UserSubscriptionForm:
    | { mode: 'create' }
    | { mode: 'edit'; userSubscriptionId: string };
};

export type LeaderboardRewardsStackParamList = {
  LeaderboardRewardsHome: undefined;
  RewardConfigsList: undefined;
  RewardConfigForm:
    | { mode: 'create' }
    | { mode: 'edit'; configId: string };
  DistributionsList: undefined;
  ManualDistribution: undefined;
};

export type NotificationManagementStackParamList = {
  NotificationManagementHome: undefined;
  CampaignsList: undefined;
  CampaignForm:
    | { mode: 'create' }
    | { mode: 'edit'; campaignId: string };
  CampaignDetail: { campaignId: string };
  TemplatesList: undefined;
  TemplateForm: undefined;
  TemplateVariantForm: { templateId: string };
  DeliveryLog: undefined;
};

export type AdminStackParamList = {
  AdminDashboard: undefined;
  SignalManagement: NavigatorScreenParams<SignalManagementStackParamList>;
  CaravanManagement: NavigatorScreenParams<CaravanManagementStackParamList>;
  GameManagement: NavigatorScreenParams<GameManagementStackParamList>;
  ItemManagement: NavigatorScreenParams<ItemManagementStackParamList>;
  SubscriptionManagement: NavigatorScreenParams<SubscriptionManagementStackParamList>;
  LeaderboardRewards: NavigatorScreenParams<LeaderboardRewardsStackParamList>;
  NotificationManagement: NavigatorScreenParams<NotificationManagementStackParamList>;
  AppVersionManagement: undefined;
  UserList: undefined;
  UserDetail: { userId: string };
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
  LFAMiniScreen: undefined;
  LFALaserScreen: undefined;
  LfaEquipment: undefined;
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
  /** A-8 · SK eşiği + misafir kapısı (kapı `YAYINDA` ya da dev probe). */
  SkEsik: undefined;
  SkMisafir: undefined;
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


