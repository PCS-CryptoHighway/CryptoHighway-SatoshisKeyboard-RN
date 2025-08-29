export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Game: undefined;
  Silkroad: undefined;
  Market: undefined;
  CryptoMarket: undefined;
  CryptoHighway: undefined;
  Signal: undefined;
};

export type AuthParamList = {
  Onboarding: undefined;
  Welcome: { transition?: 'slide_from_right' | 'slide_from_left' } | undefined;
  SignIn: { transition?: 'slide_from_right' } | undefined;
  Register: undefined;
  VerifyOtp: undefined;
  ForgotPassword: undefined;
  ResetPassword: undefined;
  AvatarSelect: undefined;
  Story: undefined;
};
