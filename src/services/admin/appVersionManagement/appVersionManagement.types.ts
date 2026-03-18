export type AppPlatform = 'IOS' | 'ANDROID' | 'WEB';

export type AdminAppInfo = {
  id: string;
  platform: AppPlatform;
  minVersion: string;
  currentVersion: string;
};

export type CreateAppInfoRequest = {
  platform: string;
  minVersion: string;
  currentVersion: string;
};

export type UpdateAppInfoRequest = {
  minVersion?: string;
  currentVersion?: string;
};
