// `@env` modülünün tipleri (react-native-dotenv, babel.config.js).
// Yalnız ADLAR: değerler depo dışındaki `.env`dedir (bkz. `.env.example`).
// Bu dosya eskiden .gitignore'daydı; klonlayan makinede tsc 7 hata veriyordu.
declare module '@env' {
  export const API_URL: string;
  export const GOOGLE_WEB_CLIENT_ID: string;
  export const ANDROID_REWARDED_AD_UNIT_ID: string;
}
